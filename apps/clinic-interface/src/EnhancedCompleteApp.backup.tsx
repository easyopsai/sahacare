import React, { useState, useEffect } from 'react';
import SimplePatientArrival from './components/SimplePatientArrival';
import RobustPatientArrival from './components/RobustPatientArrival';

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
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin' | 'patient-arrival'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Patient management state
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'M' | 'F'>('all');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  
  // Appointment management state
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [showEditAppointment, setShowEditAppointment] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  
  // Prescription management state  
  const [selectedPrescription, setSelectedPrescription] = useState<any | null>(null);
  const [showPrescriptionDetails, setShowPrescriptionDetails] = useState(false);
  const [showEditPrescription, setShowEditPrescription] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState<any | null>(null);
  const [prescriptions, setPrescriptions] = useState<any[]>([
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
  ]);

  // Medication management state
  interface Medication {
    id: string;
    name: string;
    dosage: string;
    type: 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'inhaler' | 'drops';
    category: 'antibiotic' | 'painkiller' | 'antihistamine' | 'antihypertensive' | 'antidiabetic' | 'other';
    stock: number;
    price: number;
    description?: string;
  }

  const [medications, setMedications] = useState<Medication[]>([
    { id: 'MED001', name: 'Paracétamol', dosage: '500mg', type: 'tablet', category: 'painkiller', stock: 500, price: 50, description: 'Antalgique et antipyrétique' },
    { id: 'MED002', name: 'Amoxicilline', dosage: '250mg', type: 'capsule', category: 'antibiotic', stock: 200, price: 150, description: 'Antibiotique à large spectre' },
    { id: 'MED003', name: 'Amoxicilline', dosage: '500mg', type: 'capsule', category: 'antibiotic', stock: 180, price: 250, description: 'Antibiotique à large spectre' },
    { id: 'MED004', name: 'Salbutamol', dosage: '100mcg', type: 'inhaler', category: 'other', stock: 50, price: 2500, description: 'Bronchodilatateur pour l\'asthme' },
    { id: 'MED005', name: 'Prednisolone', dosage: '5mg', type: 'tablet', category: 'other', stock: 100, price: 75, description: 'Corticostéroïde anti-inflammatoire' },
    { id: 'MED006', name: 'Metformine', dosage: '500mg', type: 'tablet', category: 'antidiabetic', stock: 300, price: 100, description: 'Antidiabétique oral' },
    { id: 'MED007', name: 'Glibenclamide', dosage: '5mg', type: 'tablet', category: 'antidiabetic', stock: 150, price: 80, description: 'Hypoglycémiant oral' },
    { id: 'MED008', name: 'Aspirine', dosage: '100mg', type: 'tablet', category: 'painkiller', stock: 400, price: 30, description: 'Antiagrégant plaquettaire' },
    { id: 'MED009', name: 'Ibuprofène', dosage: '200mg', type: 'tablet', category: 'painkiller', stock: 250, price: 60, description: 'Anti-inflammatoire non stéroïdien' },
    { id: 'MED010', name: 'Amlodipine', dosage: '5mg', type: 'tablet', category: 'antihypertensive', stock: 200, price: 120, description: 'Inhibiteur calcique pour l\'hypertension' },
    { id: 'MED011', name: 'Losartan', dosage: '50mg', type: 'tablet', category: 'antihypertensive', stock: 180, price: 150, description: 'Antagoniste des récepteurs de l\'angiotensine' },
    { id: 'MED012', name: 'Cétirizine', dosage: '10mg', type: 'tablet', category: 'antihistamine', stock: 120, price: 90, description: 'Antihistaminique H1' },
    { id: 'MED013', name: 'Oméprazole', dosage: '20mg', type: 'capsule', category: 'other', stock: 160, price: 110, description: 'Inhibiteur de la pompe à protons' },
    { id: 'MED014', name: 'Dexaméthasone', dosage: '4mg/ml', type: 'injection', category: 'other', stock: 80, price: 200, description: 'Corticostéroïde injectable' },
    { id: 'MED015', name: 'Bétaméthasone', dosage: '0.1%', type: 'cream', category: 'other', stock: 60, price: 180, description: 'Corticostéroïde topique' }
  ]);

  // Medication management state
  const [showMedicationForm, setShowMedicationForm] = useState(false);
  const [showEditMedication, setShowEditMedication] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [medicationSearch, setMedicationSearch] = useState('');
  const [medicationCategoryFilter, setMedicationCategoryFilter] = useState<'all' | 'antibiotic' | 'painkiller' | 'antihistamine' | 'antihypertensive' | 'antidiabetic' | 'other'>('all');

  // Enhanced mock data - now dynamic and updatable
  const [patients, setPatients] = useState<Patient[]>([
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

  const [appointments, setAppointments] = useState<Appointment[]>([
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

  // Patient management functions
  const handleViewPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowPatientDetails(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setShowEditPatient(true);
  };

  const handleDeletePatient = (patient: Patient) => {
    const confirmMessage = currentLanguage === 'french' 
      ? `Êtes-vous sûr de vouloir supprimer le patient ${patient.firstName} ${patient.lastName}?`
      : `Ka tabbatar da cewa kana so ka share majiyyaci ${patient.firstName} ${patient.lastName}?`;
    
    if (window.confirm(confirmMessage)) {
      setPatients(prevPatients => prevPatients.filter(p => p.id !== patient.id));
      const successMessage = currentLanguage === 'french'
        ? `Patient ${patient.firstName} ${patient.lastName} supprimé avec succès`
        : `An share majiyyaci ${patient.firstName} ${patient.lastName} cikin nasara`;
      handleSuccess(successMessage);
    }
  };

  const handleAddPatient = (patientData: Omit<Patient, 'id' | 'patientNumber'>) => {
    const newId = (patients.length + 1).toString();
    const newPatientNumber = `PAT${new Date().getFullYear()}${String(patients.length + 1).padStart(4, '0')}`;
    
    const newPatient: Patient = {
      ...patientData,
      id: newId,
      patientNumber: newPatientNumber
    };

    setPatients(prevPatients => [...prevPatients, newPatient]);
    
    const successMessage = currentLanguage === 'french'
      ? `Patient ${newPatient.firstName} ${newPatient.lastName} ajouté avec succès (${newPatient.patientNumber})`
      : `An kara majiyyaci ${newPatient.firstName} ${newPatient.lastName} cikin nasara (${newPatient.patientNumber})`;
    handleSuccess(successMessage);
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients(prevPatients => 
      prevPatients.map(p => p.id === updatedPatient.id ? updatedPatient : p)
    );
    
    const successMessage = currentLanguage === 'french'
      ? `Patient ${updatedPatient.firstName} ${updatedPatient.lastName} modifié avec succès`
      : `An gyara majiyyaci ${updatedPatient.firstName} ${updatedPatient.lastName} cikin nasara`;
    handleSuccess(successMessage);
  };

  // Appointment management functions
  const handleViewAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowAppointmentDetails(true);
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setShowEditAppointment(true);
  };

  const handleDeleteAppointment = (appointment: Appointment) => {
    const confirmMessage = currentLanguage === 'french' 
      ? `Êtes-vous sûr de vouloir supprimer le rendez-vous ${appointment.appointmentNumber}?`
      : `Ka tabbatar da cewa kana so ka share aloka ${appointment.appointmentNumber}?`;
    
    if (window.confirm(confirmMessage)) {
      setAppointments(prevAppointments => prevAppointments.filter(a => a.id !== appointment.id));
      const successMessage = currentLanguage === 'french'
        ? `Rendez-vous ${appointment.appointmentNumber} supprimé avec succès`
        : `An share aloka ${appointment.appointmentNumber} cikin nasara`;
      handleSuccess(successMessage);
    }
  };

  const handleAddAppointment = (appointmentData: Omit<Appointment, 'id' | 'appointmentNumber'>) => {
    const newId = (appointments.length + 1).toString();
    const newAppointmentNumber = `APT${new Date().getFullYear()}${String(appointments.length + 1).padStart(4, '0')}`;
    
    const newAppointment: Appointment = {
      ...appointmentData,
      id: newId,
      appointmentNumber: newAppointmentNumber
    };

    setAppointments(prevAppointments => [...prevAppointments, newAppointment]);
    
    const successMessage = currentLanguage === 'french'
      ? `Rendez-vous ${newAppointment.appointmentNumber} créé avec succès`
      : `An kirkiro aloka ${newAppointment.appointmentNumber} cikin nasara`;
    handleSuccess(successMessage);
  };

  const handleUpdateAppointment = (updatedAppointment: Appointment) => {
    setAppointments(prevAppointments => 
      prevAppointments.map(a => a.id === updatedAppointment.id ? updatedAppointment : a)
    );
    
    const successMessage = currentLanguage === 'french'
      ? `Rendez-vous ${updatedAppointment.appointmentNumber} modifié avec succès`
      : `An gyara aloka ${updatedAppointment.appointmentNumber} cikin nasara`;
    handleSuccess(successMessage);
  };

  // Prescription management functions
  const handleViewPrescription = (prescription: any) => {
    setSelectedPrescription(prescription);
    setShowPrescriptionDetails(true);
  };

  const handleEditPrescription = (prescription: any) => {
    setEditingPrescription(prescription);
    setShowEditPrescription(true);
  };

  const handleDeletePrescription = (prescription: any) => {
    const confirmMessage = currentLanguage === 'french' 
      ? `Êtes-vous sûr de vouloir supprimer l'ordonnance ${prescription.id}?`
      : `Ka tabbatar da cewa kana so ka share magani ${prescription.id}?`;
    
    if (window.confirm(confirmMessage)) {
      setPrescriptions(prevPrescriptions => prevPrescriptions.filter(p => p.id !== prescription.id));
      const successMessage = currentLanguage === 'french'
        ? `Ordonnance ${prescription.id} supprimée avec succès`
        : `An share magani ${prescription.id} cikin nasara`;
      handleSuccess(successMessage);
    }
  };

  const handleAddPrescription = (prescriptionData: any) => {
    const newId = `PRE${new Date().getFullYear()}${String(prescriptions.length + 1).padStart(4, '0')}`;
    
    const newPrescription = {
      ...prescriptionData,
      id: newId,
      date: new Date().toISOString()
    };

    setPrescriptions(prevPrescriptions => [...prevPrescriptions, newPrescription]);
    
    const successMessage = currentLanguage === 'french'
      ? `Ordonnance ${newPrescription.id} créée avec succès`
      : `An kirkiro magani ${newPrescription.id} cikin nasara`;
    handleSuccess(successMessage);
  };

  const handleUpdatePrescription = (updatedPrescription: any) => {
    setPrescriptions(prevPrescriptions => 
      prevPrescriptions.map(p => p.id === updatedPrescription.id ? updatedPrescription : p)
    );
    
    const successMessage = currentLanguage === 'french'
      ? `Ordonnance ${updatedPrescription.id} modifiée avec succès`
      : `An gyara magani ${updatedPrescription.id} cikin nasara`;
    handleSuccess(successMessage);
  };

  // Medication management functions
  const handleViewMedication = (medication: Medication) => {
    setEditingMedication(medication);
    setShowEditMedication(true);
  };

  const handleAddMedication = (medicationData: Omit<Medication, 'id'>) => {
    const newId = `MED${String(medications.length + 1).padStart(3, '0')}`;
    
    const newMedication: Medication = {
      ...medicationData,
      id: newId
    };

    setMedications(prevMedications => [...prevMedications, newMedication]);
    
    const successMessage = currentLanguage === 'french'
      ? `Médicament ${newMedication.name} ajouté avec succès`
      : `An kara magani ${newMedication.name} cikin nasara`;
    handleSuccess(successMessage);
  };

  const handleUpdateMedication = (updatedMedication: Medication) => {
    setMedications(prevMedications => 
      prevMedications.map(m => m.id === updatedMedication.id ? updatedMedication : m)
    );
    
    const successMessage = currentLanguage === 'french'
      ? `Médicament ${updatedMedication.name} modifié avec succès`
      : `An gyara magani ${updatedMedication.name} cikin nasara`;
    handleSuccess(successMessage);
  };

  const handleDeleteMedication = (medication: Medication) => {
    const confirmMessage = currentLanguage === 'french'
      ? `Êtes-vous sûr de vouloir supprimer le médicament ${medication.name}?`
      : `Shin kun tabbata kuna son share magani ${medication.name}?`;
      
    if (window.confirm(confirmMessage)) {
      setMedications(prevMedications => prevMedications.filter(m => m.id !== medication.id));
      const successMessage = currentLanguage === 'french'
        ? `Médicament ${medication.name} supprimé avec succès`
        : `An share magani ${medication.name} cikin nasara`;
      handleSuccess(successMessage);
    }
  };

  const filteredMedications = medications.filter(medication => {
    const matchesSearch = medicationSearch === '' || 
      medication.name.toLowerCase().includes(medicationSearch.toLowerCase()) ||
      medication.dosage.toLowerCase().includes(medicationSearch.toLowerCase());
    
    const matchesCategory = medicationCategoryFilter === 'all' || medication.category === medicationCategoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patientSearch === '' || 
      patient.firstName.toLowerCase().includes(patientSearch.toLowerCase()) ||
      patient.lastName.toLowerCase().includes(patientSearch.toLowerCase()) ||
      patient.patientNumber.toLowerCase().includes(patientSearch.toLowerCase());
    
    const matchesGender = genderFilter === 'all' || patient.gender === genderFilter;
    
    return matchesSearch && matchesGender;
  });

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
          const formData = new FormData(e.target as HTMLFormElement);
          
          const newPatientData = {
            firstName: formData.get('firstName') as string,
            lastName: formData.get('lastName') as string,
            dateOfBirth: formData.get('dateOfBirth') as string,
            gender: formData.get('gender') as 'M' | 'F',
            phone: formData.get('phone') as string,
            emergencyContact: formData.get('emergencyContact') as string,
            address: formData.get('address') as string,
            preferredLanguage: formData.get('preferredLanguage') as 'french' | 'hausa',
            medicalHistory: formData.get('medicalHistory') as string || undefined,
            allergies: formData.get('allergies') as string || undefined,
            lastVisit: undefined
          };
          
          handleAddPatient(newPatientData);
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
                    name="firstName"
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
                    name="lastName"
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
                    name="dateOfBirth"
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
                    name="gender"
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
                    name="phone"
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
                    name="emergencyContact"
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
                    name="address"
                    rows={3}
                    required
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
                    name="medicalHistory"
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
                    name="allergies"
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
                    name="preferredLanguage"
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

      {/* Story 3.2: Patient Arrival Status Management Demo */}
      <div style={{ 
        background: 'linear-gradient(135deg, #059669, #047857)', 
        padding: '32px', 
        borderRadius: '12px', 
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                📋 {currentLanguage === 'french' ? 'Story 3.2: Gestion Arrivée Patients' : 'Story 3.2: Sarrafa Zuwan Majiyyaci'}
                <span style={{
                  background: 'rgba(255,255,255,0.2)',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {currentLanguage === 'french' ? 'NOUVEAU' : 'SABON'}
                </span>
              </h3>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '16px', lineHeight: 1.5 }}>
                {currentLanguage === 'french' 
                  ? 'Boutons tactiles de 120x80px avec confirmation visuelle, fonctionnalité ANNULER de 10 secondes, et notifications SMS automatiques.'
                  : 'Maballan taɓa masu girma 120x80px tare da tabbatar da hangen nesa, aikin SOKE na daƙiƙa 10, da sanarwar SMS ta atomatik.'
                }
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setCurrentView('patient-arrival')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              🚀 {currentLanguage === 'french' ? 'Voir la Démonstration' : 'Duba Nunin'}
            </button>
            
            <div style={{
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '6px',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              ✅ {currentLanguage === 'french' ? 'Tactile • Visual • Audit • SMS' : 'Taɓawa • Gani • Bincike • SMS'}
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
            {filteredPatients.length}{filteredPatients.length !== patients.length ? ` / ${patients.length}` : ''}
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
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder={currentLanguage === 'french' ? '🔍 Rechercher des patients...' : '🔍 Neman marasa lafiya...'}
              style={{
                flex: 1,
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <select 
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'all' | 'M' | 'F')}
              style={{
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              <option value="all">{currentLanguage === 'french' ? 'Tous' : 'Duka'}</option>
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
              {filteredPatients.map((patient, index) => (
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
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleViewPatient(patient)}
                        style={{
                          background: '#f0f9ff',
                          color: '#2563eb',
                          border: '1px solid #2563eb',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={currentLanguage === 'french' ? 'Voir détails' : 'Duba cikakkun bayanai'}
                      >
                        👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
                      </button>
                      <button
                        onClick={() => handlePrint('patient', patient)}
                        style={{
                          background: '#f9fafb',
                          color: '#374151',
                          border: '1px solid #d1d5db',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={currentLanguage === 'french' ? 'Imprimer fiche' : 'Buga takarda'}
                      >
                        🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
                      </button>
                      <button
                        onClick={() => handleEditPatient(patient)}
                        style={{
                          background: '#f0fdf4',
                          color: '#059669',
                          border: '1px solid #059669',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={currentLanguage === 'french' ? 'Modifier patient' : 'Gyara majiyyaci'}
                      >
                        ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                      </button>
                      <button
                        onClick={() => handleDeletePatient(patient)}
                        style={{
                          background: '#fef2f2',
                          color: '#dc2626',
                          border: '1px solid #dc2626',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={currentLanguage === 'french' ? 'Supprimer patient' : 'Share majiyyaci'}
                      >
                        🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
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
                        onClick={() => handleViewAppointment(appointment)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid #2563eb',
                          borderRadius: '6px',
                          background: '#f0f9ff',
                          color: '#2563eb',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
                      </button>
                      <button
                        onClick={() => handleEditAppointment(appointment)}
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
                        onClick={() => handleDeleteAppointment(appointment)}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          borderRadius: '6px',
                          background: '#dc2626',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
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
                  onClick={() => handleViewPrescription(prescription)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #2563eb',
                    borderRadius: '6px',
                    background: '#f0f9ff',
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
                </button>
                <button
                  onClick={() => handleEditPrescription(prescription)}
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
                <button
                  onClick={() => handleDeletePrescription(prescription)}
                  style={{
                    padding: '6px 12px',
                    border: 'none',
                    borderRadius: '6px',
                    background: '#dc2626',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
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
        
        {/* Medication Management */}
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              💊 {currentLanguage === 'french' ? 'Gestion Médicaments' : 'Gudanar da Magunguna'}
            </h3>
            <button
              onClick={() => setShowMedicationForm(true)}
              style={{
                background: '#7c3aed',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              + {currentLanguage === 'french' ? 'Nouveau' : 'Sabon'}
            </button>
          </div>
          
          <div style={{ padding: '20px' }}>
            {/* Search and Filter */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher médicament...' : 'Nemo magani...'}
                value={medicationSearch}
                onChange={(e) => setMedicationSearch(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <select
                value={medicationCategoryFilter}
                onChange={(e) => setMedicationCategoryFilter(e.target.value as any)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              >
                <option value="all">{currentLanguage === 'french' ? 'Toutes catégories' : 'Dukkan nau\'o\'i'}</option>
                <option value="antibiotic">{currentLanguage === 'french' ? 'Antibiotiques' : 'Maganin cuta'}</option>
                <option value="painkiller">{currentLanguage === 'french' ? 'Antalgiques' : 'Maganin ciwo'}</option>
                <option value="antidiabetic">{currentLanguage === 'french' ? 'Antidiabétiques' : 'Maganin sukari'}</option>
                <option value="antihypertensive">{currentLanguage === 'french' ? 'Antihypertenseurs' : 'Maganin hawan jini'}</option>
                <option value="antihistamine">{currentLanguage === 'french' ? 'Antihistaminiques' : 'Maganin rashin lafiya'}</option>
                <option value="other">{currentLanguage === 'french' ? 'Autres' : 'Wasu'}</option>
              </select>
            </div>
            
            {/* Medications List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
              {filteredMedications.map((medication) => (
                <div key={medication.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  background: medication.stock < 50 ? '#fef2f2' : 'transparent'
                }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      {medication.name} {medication.dosage}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280', display: 'flex', gap: '12px' }}>
                      <span>{currentLanguage === 'french' ? 'Stock' : 'Yawa'}: {medication.stock}</span>
                      <span>{medication.price} CFA</span>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '10px',
                        fontSize: '10px',
                        fontWeight: '500',
                        background: medication.category === 'antibiotic' ? '#dbeafe' :
                                   medication.category === 'painkiller' ? '#dcfce7' :
                                   medication.category === 'antidiabetic' ? '#fef3c7' : '#f3f4f6',
                        color: medication.category === 'antibiotic' ? '#1d4ed8' :
                               medication.category === 'painkiller' ? '#15803d' :
                               medication.category === 'antidiabetic' ? '#d97706' : '#374151'
                      }}>
                        {medication.category}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleViewMedication(medication)}
                      style={{
                        background: 'none',
                        border: '1px solid #d1d5db',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteMedication(medication)}
                      style={{
                        background: 'none',
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              {filteredMedications.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                  {currentLanguage === 'french' ? 'Aucun médicament trouvé' : 'Ba a sami magani ba'}
                </div>
              )}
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

  const renderPatientArrival = () => (
    <RobustPatientArrival currentLanguage={currentLanguage} />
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
              { id: 'patient-arrival', icon: '📋', label: currentLanguage === 'french' ? 'Arrivée Patients (Story 3.2)' : 'Zuwan Majiyyaci (Story 3.2)', count: null, highlight: true },
              { id: 'prescriptions', icon: '💊', label: currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna', count: 3 },
              { id: 'pharmacy', icon: '🏥', label: currentLanguage === 'french' ? 'Pharmacie' : 'Pharmacy', count: null },
              { id: 'admin', icon: '⚙️', label: currentLanguage === 'french' ? 'Administration' : 'Gudanarwa', count: null }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                style={{
                  background: item.highlight ? 'linear-gradient(135deg, #059669, #047857)' : 'none',
                  border: 'none',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: item.highlight ? 'white' : (currentView === item.id ? '#2563eb' : '#6b7280'),
                  borderBottom: currentView === item.id ? '3px solid #2563eb' : '3px solid transparent',
                  borderRadius: item.highlight ? '6px' : '0',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                  boxShadow: item.highlight ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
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
        {currentView === 'patient-arrival' && renderPatientArrival()}
      </main>

      {/* Forms and Modals */}
      {showPatientForm && <PatientForm />}
      {showCalendar && <Calendar />}
      
      {/* Patient Details Modal */}
      {showPatientDetails && selectedPatient && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                👤 {currentLanguage === 'french' ? 'Détails du Patient' : 'Cikakkun Bayanan Majiyyaci'}
              </h2>
              <button
                onClick={() => setShowPatientDetails(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              {/* Patient Avatar and Basic Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', background: '#f8fafc', borderRadius: '8px' }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: selectedPatient.gender === 'M' ? '#dbeafe' : '#fce7f3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '40px'
                }}>
                  {selectedPatient.gender === 'M' ? '👨' : '👩'}
                </div>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 8px 0', color: '#1f2937' }}>
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px 0' }}>
                    🆔 {selectedPatient.patientNumber}
                  </p>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    {selectedPatient.preferredLanguage === 'hausa' ? '🏴 Hausa' : '🇫🇷 Français'}
                  </p>
                </div>
              </div>
              
              {/* Personal Information */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📋 {currentLanguage === 'french' ? 'Informations Personnelles' : 'Bayanan Sirri'}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Date de naissance' : 'Ranar haihuwa'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {new Date(selectedPatient.dateOfBirth).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Âge' : 'Shekara'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {new Date().getFullYear() - new Date(selectedPatient.dateOfBirth).getFullYear()} {currentLanguage === 'french' ? 'ans' : 'shekara'}
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Genre' : 'Jinsi'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {selectedPatient.gender === 'M' ? (currentLanguage === 'french' ? 'Masculin' : 'Namiji') : (currentLanguage === 'french' ? 'Féminin' : 'Mace')}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Contact Information */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📞 {currentLanguage === 'french' ? 'Contact' : 'Tuntuɓa'}
                </h4>
                <div style={{ display: 'grid', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Téléphone' : 'Wayar tarho'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {selectedPatient.phone}
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Contact d\'urgence' : 'Lambar gaggawa'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {selectedPatient.emergencyContact}
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                      {currentLanguage === 'french' ? 'Adresse' : 'Adireshi'}
                    </label>
                    <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0' }}>
                      {selectedPatient.address}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Medical Information */}
              {(selectedPatient.medicalHistory || selectedPatient.allergies) && (
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                    🏥 {currentLanguage === 'french' ? 'Informations Médicales' : 'Bayanan Lafiya'}
                  </h4>
                  <div style={{ display: 'grid', gap: '16px' }}>
                    {selectedPatient.medicalHistory && (
                      <div>
                        <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                          {currentLanguage === 'french' ? 'Antécédents médicaux' : 'Tarihin lafiya'}
                        </label>
                        <p style={{ fontSize: '14px', color: '#1f2937', margin: '4px 0 0 0', padding: '8px', background: '#f9fafb', borderRadius: '4px' }}>
                          {selectedPatient.medicalHistory}
                        </p>
                      </div>
                    )}
                    {selectedPatient.allergies && (
                      <div>
                        <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                          {currentLanguage === 'french' ? 'Allergies' : 'Abubuwan da suka cutar'}
                        </label>
                        <p style={{ fontSize: '14px', color: '#dc2626', margin: '4px 0 0 0', padding: '8px', background: '#fef2f2', borderRadius: '4px' }}>
                          ⚠️ {selectedPatient.allergies}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Last Visit */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📅 {currentLanguage === 'french' ? 'Dernière Visite' : 'Ziyara ta Ƙarshe'}
                </h4>
                <p style={{ fontSize: '14px', color: '#1f2937', padding: '12px', background: '#f0f9ff', borderRadius: '8px', margin: 0 }}>
                  {selectedPatient.lastVisit ? 
                    new Date(selectedPatient.lastVisit).toLocaleDateString('fr-FR') : 
                    (currentLanguage === 'french' ? 'Aucune visite enregistrée' : 'Babu ziyarar da aka rubuta')
                  }
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => handlePrint('patient', selectedPatient)}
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
                  gap: '8px'
                }}
              >
                🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
              </button>
              <button
                onClick={() => {
                  setShowPatientDetails(false);
                  handleEditPatient(selectedPatient);
                }}
                style={{
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
              </button>
              <button
                onClick={() => setShowPatientDetails(false)}
                style={{
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                {currentLanguage === 'french' ? 'Fermer' : 'Rufe'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Patient Edit Modal */}
      {showEditPatient && editingPatient && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                ✏️ {currentLanguage === 'french' ? 'Modifier Patient' : 'Gyara Majiyyaci'}
              </h2>
              <button
                onClick={() => setShowEditPatient(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const updatedPatient = {
                ...editingPatient,
                firstName: formData.get('firstName') as string,
                lastName: formData.get('lastName') as string,
                phone: formData.get('phone') as string,
                emergencyContact: formData.get('emergencyContact') as string,
                address: formData.get('address') as string,
                medicalHistory: formData.get('medicalHistory') as string,
                allergies: formData.get('allergies') as string
              };
              
              handleUpdatePatient(updatedPatient);
              setShowEditPatient(false);
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                    {currentLanguage === 'french' ? 'Prénom *' : 'Suna na farko *'}
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    defaultValue={editingPatient.firstName}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                    {currentLanguage === 'french' ? 'Nom *' : 'Suna na ƙarshe *'}
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    defaultValue={editingPatient.lastName}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                    {currentLanguage === 'french' ? 'Téléphone *' : 'Wayar tarho *'}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    defaultValue={editingPatient.phone}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                    {currentLanguage === 'french' ? 'Contact d\'urgence' : 'Lambar gaggawa'}
                  </label>
                  <input
                    type="tel"
                    name="emergencyContact"
                    defaultValue={editingPatient.emergencyContact}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>
              </div>
              
              <div style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  {currentLanguage === 'french' ? 'Adresse *' : 'Adireshi *'}
                </label>
                <textarea
                  name="address"
                  defaultValue={editingPatient.address}
                  required
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    resize: 'vertical'
                  }}
                />
              </div>
              
              <div style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  {currentLanguage === 'french' ? 'Antécédents médicaux' : 'Tarihin lafiya'}
                </label>
                <textarea
                  name="medicalHistory"
                  defaultValue={editingPatient.medicalHistory || ''}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    resize: 'vertical'
                  }}
                />
              </div>
              
              <div style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  {currentLanguage === 'french' ? 'Allergies' : 'Abubuwan da suka cutar'}
                </label>
                <textarea
                  name="allergies"
                  defaultValue={editingPatient.allergies || ''}
                  rows={2}
                  placeholder={currentLanguage === 'french' ? 'Ex: Pénicilline, Aspirine...' : 'Misali: Penicillin, Aspirin...'}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    resize: 'vertical'
                  }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowEditPatient(false)}
                  style={{
                    background: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    color: '#374151',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
                </button>
                <button
                  type="submit"
                  style={{
                    background: '#059669',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Sauvegarder' : 'Ajiye'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Form */}
      {showPrescriptionForm && (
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
            maxWidth: '800px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              💊 {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              // Parse medications from form
              const medications: string[] = [];
              const medicationInputs = (e.target as HTMLFormElement).querySelectorAll('input[name^="medication"]');
              medicationInputs.forEach((input: any) => {
                if (input.value.trim()) {
                  medications.push(input.value.trim());
                }
              });
              
              const newPrescriptionData = {
                patient: formData.get('patient') as string,
                doctor: formData.get('doctor') as string,
                date: new Date().toISOString().slice(0, 16).replace('T', ' '),
                medications: medications,
                status: 'pending' as const,
                notes: formData.get('notes') as string || undefined
              };
              
              handleAddPrescription(newPrescriptionData);
              setShowPrescriptionForm(false);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Patient and Doctor Information */}
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    👥 {currentLanguage === 'french' ? 'Informations Médicales' : 'Bayanan Likitanci'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Patient *' : 'Majiyyaci *'}
                      </label>
                      <input
                        type="text"
                        name="patient"
                        required
                        placeholder={currentLanguage === 'french' ? 'Nom complet du patient' : 'Cikakken sunan majiyyaci'}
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
                        {currentLanguage === 'french' ? 'Médecin *' : 'Likita *'}
                      </label>
                      <select
                        name="doctor"
                        required
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Dr. Mamadou Diallo">Dr. Mamadou Diallo</option>
                        <option value="Dr. Fatima Ousmane">Dr. Fatima Ousmane</option>
                        <option value="Dr. Ali Hassan">Dr. Ali Hassan</option>
                        <option value="Dr. Zeinab Moussa">Dr. Zeinab Moussa</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Medications */}
                <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    💊 {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
                  </h3>
                  
                  <div id="medications-container">
                    <div style={{ display: 'grid', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? 'Médicament 1 *' : 'Magani 1 *'}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name="medication1-select"
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector('input[name="medication1"]') as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name="medication1"
                            required
                            placeholder={currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé...' : 'Ko rubuta wani magani...'}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? 'Médicament 2' : 'Magani 2'}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name="medication2-select"
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector('input[name="medication2"]') as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name="medication2"
                            placeholder={currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé (optionnel)...' : 'Ko rubuta wani magani (na zaɓi)...'}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? 'Médicament 3' : 'Magani 3'}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name="medication3-select"
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector('input[name="medication3"]') as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name="medication3"
                            placeholder={currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé (optionnel)...' : 'Ko rubuta wani magani (na zaɓi)...'}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? 'Médicament 4' : 'Magani 4'}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name="medication4-select"
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector('input[name="medication4"]') as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name="medication4"
                            placeholder={currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé (optionnel)...' : 'Ko rubuta wani magani (na zaɓi)...'}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? 'Médicament 5' : 'Magani 5'}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name="medication5-select"
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector('input[name="medication5"]') as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name="medication5"
                            placeholder={currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé (optionnel)...' : 'Ko rubuta wani magani (na zaɓi)...'}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Instructions and Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Instructions / Notes' : 'Umarni / Bayanai'}
                  </label>
                  <textarea
                    name="notes"
                    rows={4}
                    placeholder={currentLanguage === 'french' ? 'Instructions de prise, posologie, durée du traitement...' : 'Yadda za a sha, adadin da za a sha, tsawon lokacin magani...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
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
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Créer Ordonnance' : 'Kirkiro Magani'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Medication Form */}
      {showMedicationForm && (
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
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              💊 {currentLanguage === 'french' ? 'Nouveau Médicament' : 'Sabon Magani'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              const newMedicationData = {
                name: formData.get('name') as string,
                dosage: formData.get('dosage') as string,
                type: formData.get('type') as 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'inhaler' | 'drops',
                category: formData.get('category') as 'antibiotic' | 'painkiller' | 'antihistamine' | 'antihypertensive' | 'antidiabetic' | 'other',
                stock: Number(formData.get('stock')),
                price: Number(formData.get('price')),
                description: formData.get('description') as string || undefined
              };
              
              handleAddMedication(newMedicationData);
              setShowMedicationForm(false);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Basic Information */}
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    📝 {currentLanguage === 'french' ? 'Informations de base' : 'Asalin bayanai'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Nom du médicament *' : 'Sunan magani *'}
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder={currentLanguage === 'french' ? 'ex: Paracétamol' : 'misali: Paracetamol'}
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
                        {currentLanguage === 'french' ? 'Dosage *' : 'Adadin *'}
                      </label>
                      <input
                        type="text"
                        name="dosage"
                        required
                        placeholder={currentLanguage === 'french' ? 'ex: 500mg' : 'misali: 500mg'}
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
                        {currentLanguage === 'french' ? 'Type *' : 'Nau\'i *'}
                      </label>
                      <select
                        name="type"
                        required
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="tablet">{currentLanguage === 'french' ? 'Comprimé' : 'Kwambo'}</option>
                        <option value="capsule">{currentLanguage === 'french' ? 'Gélule' : 'Capsule'}</option>
                        <option value="syrup">{currentLanguage === 'french' ? 'Sirop' : 'Maganin ruwa'}</option>
                        <option value="injection">{currentLanguage === 'french' ? 'Injection' : 'Allura'}</option>
                        <option value="cream">{currentLanguage === 'french' ? 'Crème' : 'Maganin shafa'}</option>
                        <option value="inhaler">{currentLanguage === 'french' ? 'Inhalateur' : 'Na numfashi'}</option>
                        <option value="drops">{currentLanguage === 'french' ? 'Gouttes' : 'Ɛigo-Ɛigo'}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Catégorie *' : 'Nau\'i *'}
                      </label>
                      <select
                        name="category"
                        required
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="antibiotic">{currentLanguage === 'french' ? 'Antibiotique' : 'Maganin cuta'}</option>
                        <option value="painkiller">{currentLanguage === 'french' ? 'Antalgique' : 'Maganin ciwo'}</option>
                        <option value="antidiabetic">{currentLanguage === 'french' ? 'Antidiabétique' : 'Maganin sukari'}</option>
                        <option value="antihypertensive">{currentLanguage === 'french' ? 'Antihypertenseur' : 'Maganin hawan jini'}</option>
                        <option value="antihistamine">{currentLanguage === 'french' ? 'Antihistaminique' : 'Maganin rashin lafiya'}</option>
                        <option value="other">{currentLanguage === 'french' ? 'Autre' : 'Wani'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Stock and Price */}
                <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    💰 {currentLanguage === 'french' ? 'Stock et Prix' : 'Yawa da Farashi'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Stock initial *' : 'Adadin farko *'}
                      </label>
                      <input
                        type="number"
                        name="stock"
                        required
                        min="0"
                        placeholder="100"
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
                        {currentLanguage === 'french' ? 'Prix unitaire (CFA) *' : 'Farashin ɗaya (CFA) *'}
                      </label>
                      <input
                        type="number"
                        name="price"
                        required
                        min="1"
                        step="1"
                        placeholder="50"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Description (optionnelle)' : 'Bayani (na zaɓi)'}
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    placeholder={currentLanguage === 'french' ? 'Utilisation, contre-indications...' : 'Yadda ake amfani, abubuwan da ya hana...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowMedicationForm(false)}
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
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Ajouter Médicament' : 'Kara Magani'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Medication Form */}
      {showEditMedication && editingMedication && (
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
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ✏️ {currentLanguage === 'french' ? 'Modifier Médicament' : 'Gyara Magani'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              const updatedMedicationData: Medication = {
                ...editingMedication,
                name: formData.get('name') as string,
                dosage: formData.get('dosage') as string,
                type: formData.get('type') as 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'inhaler' | 'drops',
                category: formData.get('category') as 'antibiotic' | 'painkiller' | 'antihistamine' | 'antihypertensive' | 'antidiabetic' | 'other',
                stock: Number(formData.get('stock')),
                price: Number(formData.get('price')),
                description: formData.get('description') as string || undefined
              };
              
              handleUpdateMedication(updatedMedicationData);
              setShowEditMedication(false);
              setEditingMedication(null);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Basic Information */}
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    📝 {currentLanguage === 'french' ? 'Informations de base' : 'Asalin bayanai'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Nom du médicament *' : 'Sunan magani *'}
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        defaultValue={editingMedication.name}
                        placeholder={currentLanguage === 'french' ? 'ex: Paracétamol' : 'misali: Paracetamol'}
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
                        {currentLanguage === 'french' ? 'Dosage *' : 'Adadin *'}
                      </label>
                      <input
                        type="text"
                        name="dosage"
                        required
                        defaultValue={editingMedication.dosage}
                        placeholder={currentLanguage === 'french' ? 'ex: 500mg' : 'misali: 500mg'}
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
                        {currentLanguage === 'french' ? 'Type *' : 'Nau\'i *'}
                      </label>
                      <select
                        name="type"
                        required
                        defaultValue={editingMedication.type}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="tablet">{currentLanguage === 'french' ? 'Comprimé' : 'Kwambo'}</option>
                        <option value="capsule">{currentLanguage === 'french' ? 'Gélule' : 'Capsule'}</option>
                        <option value="syrup">{currentLanguage === 'french' ? 'Sirop' : 'Maganin ruwa'}</option>
                        <option value="injection">{currentLanguage === 'french' ? 'Injection' : 'Allura'}</option>
                        <option value="cream">{currentLanguage === 'french' ? 'Crème' : 'Maganin shafa'}</option>
                        <option value="inhaler">{currentLanguage === 'french' ? 'Inhalateur' : 'Na numfashi'}</option>
                        <option value="drops">{currentLanguage === 'french' ? 'Gouttes' : 'Ɛigo-Ɛigo'}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Catégorie *' : 'Nau\'i *'}
                      </label>
                      <select
                        name="category"
                        required
                        defaultValue={editingMedication.category}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="antibiotic">{currentLanguage === 'french' ? 'Antibiotique' : 'Maganin cuta'}</option>
                        <option value="painkiller">{currentLanguage === 'french' ? 'Antalgique' : 'Maganin ciwo'}</option>
                        <option value="antidiabetic">{currentLanguage === 'french' ? 'Antidiabétique' : 'Maganin sukari'}</option>
                        <option value="antihypertensive">{currentLanguage === 'french' ? 'Antihypertenseur' : 'Maganin hawan jini'}</option>
                        <option value="antihistamine">{currentLanguage === 'french' ? 'Antihistaminique' : 'Maganin rashin lafiya'}</option>
                        <option value="other">{currentLanguage === 'french' ? 'Autre' : 'Wani'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Stock and Price */}
                <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    💰 {currentLanguage === 'french' ? 'Stock et Prix' : 'Yawa da Farashi'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Stock actuel *' : 'Adadin yanzu *'}
                      </label>
                      <input
                        type="number"
                        name="stock"
                        required
                        min="0"
                        defaultValue={editingMedication.stock}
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
                        {currentLanguage === 'french' ? 'Prix unitaire (CFA) *' : 'Farashin ɗaya (CFA) *'}
                      </label>
                      <input
                        type="number"
                        name="price"
                        required
                        min="1"
                        step="1"
                        defaultValue={editingMedication.price}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Description (optionnelle)' : 'Bayani (na zaɓi)'}
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={editingMedication.description || ''}
                    placeholder={currentLanguage === 'french' ? 'Utilisation, contre-indications...' : 'Yadda ake amfani, abubuwan da ya hana...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditMedication(false);
                    setEditingMedication(null);
                  }}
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
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Sauvegarder' : 'Ajiye'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Appointment Form */}
      {showEditAppointment && editingAppointment && (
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
              ✏️ {currentLanguage === 'french' ? 'Modifier Rendez-vous' : 'Gyara Aloka'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              const updatedAppointmentData: Appointment = {
                ...editingAppointment,
                patientName: formData.get('patientName') as string,
                doctorName: formData.get('doctorName') as string,
                serviceName: formData.get('serviceName') as string,
                appointmentDate: formData.get('appointmentDate') as string,
                status: formData.get('status') as 'scheduled' | 'confirmed' | 'completed' | 'cancelled',
                priority: formData.get('priority') as 'normal' | 'high' | 'urgent',
                totalCost: Number(formData.get('totalCost')),
                duration: Number(formData.get('duration')),
                notes: formData.get('notes') as string || undefined
              };
              
              handleUpdateAppointment(updatedAppointmentData);
              setShowEditAppointment(false);
              setEditingAppointment(null);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Patient Information */}
                <div style={{ background: '#f0f9ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    👤 {currentLanguage === 'french' ? 'Informations Patient' : 'Bayanan Majiyyaci'}
                  </h3>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                      {currentLanguage === 'french' ? 'Nom du Patient *' : 'Sunan Majiyyaci *'}
                    </label>
                    <input
                      type="text"
                      name="patientName"
                      required
                      defaultValue={editingAppointment.patientName}
                      placeholder={currentLanguage === 'french' ? 'Nom complet du patient' : 'Cikakken sunan majiyyaci'}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '16px'
                      }}
                    />
                  </div>
                </div>

                {/* Appointment Details */}
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    📋 {currentLanguage === 'french' ? 'Détails du Rendez-vous' : 'Cikakkun Bayanan Aloka'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Médecin *' : 'Likita *'}
                      </label>
                      <select
                        name="doctorName"
                        required
                        defaultValue={editingAppointment.doctorName}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Dr. Mamadou Diallo">Dr. Mamadou Diallo</option>
                        <option value="Dr. Fatima Ousmane">Dr. Fatima Ousmane</option>
                        <option value="Dr. Ali Hassan">Dr. Ali Hassan</option>
                        <option value="Dr. Zeinab Moussa">Dr. Zeinab Moussa</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Service *' : 'Sabis *'}
                      </label>
                      <select
                        name="serviceName"
                        required
                        defaultValue={editingAppointment.serviceName}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Consultation générale">Consultation générale</option>
                        <option value="Pédiatrie">Pédiatrie</option>
                        <option value="Gynécologie">Gynécologie</option>
                        <option value="Cardiologie">Cardiologie</option>
                        <option value="Dermatologie">Dermatologie</option>
                        <option value="Ophtalmologie">Ophtalmologie</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Date et Heure *' : 'Kwana da Lokaci *'}
                      </label>
                      <input
                        type="datetime-local"
                        name="appointmentDate"
                        required
                        defaultValue={new Date(editingAppointment.appointmentDate).toISOString().slice(0, 16)}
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
                        {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                      </label>
                      <select
                        name="status"
                        defaultValue={editingAppointment.status}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="scheduled">{currentLanguage === 'french' ? 'Programmé' : 'An shirya'}</option>
                        <option value="confirmed">{currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar'}</option>
                        <option value="completed">{currentLanguage === 'french' ? 'Terminé' : 'An gama'}</option>
                        <option value="cancelled">{currentLanguage === 'french' ? 'Annulé' : 'An soke'}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Priorité' : 'Muhimmanci'}
                      </label>
                      <select
                        name="priority"
                        defaultValue={editingAppointment.priority}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="normal">{currentLanguage === 'french' ? 'Normal' : 'Na yau da yau'}</option>
                        <option value="high">{currentLanguage === 'french' ? 'Élevée' : 'Mai girma'}</option>
                        <option value="urgent">{currentLanguage === 'french' ? 'Urgent' : 'Gaggawa'}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Coût (CFA) *' : 'Farashi (CFA) *'}
                      </label>
                      <input
                        type="number"
                        name="totalCost"
                        required
                        min="1000"
                        step="500"
                        defaultValue={editingAppointment.totalCost}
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
                        {currentLanguage === 'french' ? 'Durée (minutes)' : 'Tsawon lokaci (minutes)'}
                      </label>
                      <select
                        name="duration"
                        defaultValue={editingAppointment.duration}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="30">30 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="60">60 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="90">90 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="120">120 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Notes (optionnel)' : 'Bayanai (na zaɓi)'}
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    defaultValue={editingAppointment.notes || ''}
                    placeholder={currentLanguage === 'french' ? 'Notes additionnelles...' : 'Ƙarin bayanai...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditAppointment(false);
                    setEditingAppointment(null);
                  }}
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
                  type="button"
                  onClick={() => {
                    if (window.confirm(currentLanguage === 'french' ? 'Supprimer ce rendez-vous?' : 'Share wannan aloka?')) {
                      handleDeleteAppointment(editingAppointment);
                      setShowEditAppointment(false);
                      setEditingAppointment(null);
                    }
                  }}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #ef4444',
                    borderRadius: '6px',
                    backgroundColor: '#fef2f2',
                    color: '#ef4444',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                </button>
                
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '6px',
                    backgroundColor: '#059669',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Sauvegarder' : 'Ajiye'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Prescription Form */}
      {showEditPrescription && editingPrescription && (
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
            maxWidth: '800px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ✏️ {currentLanguage === 'french' ? 'Modifier Ordonnance' : 'Gyara Magani'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              // Parse medications from form
              const medications: string[] = [];
              const medicationInputs = (e.target as HTMLFormElement).querySelectorAll('input[name^="medication"]');
              medicationInputs.forEach((input: any) => {
                if (input.value.trim()) {
                  medications.push(input.value.trim());
                }
              });
              
              const updatedPrescriptionData = {
                ...editingPrescription,
                patient: formData.get('patient') as string,
                doctor: formData.get('doctor') as string,
                medications: medications,
                status: formData.get('status') as 'pending' | 'dispensed',
                notes: formData.get('notes') as string || undefined
              };
              
              handleUpdatePrescription(updatedPrescriptionData);
              setShowEditPrescription(false);
              setEditingPrescription(null);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Patient and Doctor Information */}
                <div style={{ background: '#faf5ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    👥 {currentLanguage === 'french' ? 'Informations Médicales' : 'Bayanan Likitanci'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Patient *' : 'Majiyyaci *'}
                      </label>
                      <input
                        type="text"
                        name="patient"
                        required
                        defaultValue={editingPrescription.patient}
                        placeholder={currentLanguage === 'french' ? 'Nom complet du patient' : 'Cikakken sunan majiyyaci'}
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
                        {currentLanguage === 'french' ? 'Médecin *' : 'Likita *'}
                      </label>
                      <select
                        name="doctor"
                        required
                        defaultValue={editingPrescription.doctor}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Dr. Mamadou Diallo">Dr. Mamadou Diallo</option>
                        <option value="Dr. Fatima Ousmane">Dr. Fatima Ousmane</option>
                        <option value="Dr. Ali Hassan">Dr. Ali Hassan</option>
                        <option value="Dr. Zeinab Moussa">Dr. Zeinab Moussa</option>
                      </select>
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                      {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                    </label>
                    <select
                      name="status"
                      defaultValue={editingPrescription.status}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '16px'
                      }}
                    >
                      <option value="pending">{currentLanguage === 'french' ? 'En attente' : 'Ana jira'}</option>
                      <option value="dispensed">{currentLanguage === 'french' ? 'Dispensée' : 'An bayar'}</option>
                    </select>
                  </div>
                </div>

                {/* Medications */}
                <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    💊 {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
                  </h3>
                  
                  <div style={{ display: 'grid', gap: '12px' }}>
                    {[0, 1, 2, 3, 4].map((index) => (
                      <div key={index}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                          {currentLanguage === 'french' ? `Médicament ${index + 1}` : `Magani ${index + 1}`}
                          {index === 0 ? ' *' : ''}
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <select
                            name={`medication${index + 1}-select`}
                            onChange={(e) => {
                              const input = (e.target.form as HTMLFormElement).querySelector(`input[name="medication${index + 1}"]`) as HTMLInputElement;
                              if (input) input.value = e.target.value;
                            }}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">{currentLanguage === 'french' ? 'Sélectionner un médicament' : 'Zaɓi magani'}</option>
                            {medications.map((med) => (
                              <option key={med.id} value={`${med.name} ${med.dosage}`}>
                                {med.name} {med.dosage} - {med.price} CFA (Stock: {med.stock})
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
                            {currentLanguage === 'french' ? 'OU' : 'KO'}
                          </div>
                          <input
                            type="text"
                            name={`medication${index + 1}`}
                            required={index === 0}
                            defaultValue={editingPrescription.medications[index] || ''}
                            placeholder={index === 0 
                              ? (currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé...' : 'Ko rubuta wani magani...')
                              : (currentLanguage === 'french' ? 'Ou tapez un médicament personnalisé (optionnel)...' : 'Ko rubuta wani magani (na zaɓi)...')
                            }
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Instructions and Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Instructions / Notes' : 'Umarni / Bayanai'}
                  </label>
                  <textarea
                    name="notes"
                    rows={4}
                    defaultValue={editingPrescription.notes || ''}
                    placeholder={currentLanguage === 'french' ? 'Instructions de prise, posologie, durée du traitement...' : 'Yadda za a sha, adadin da za a sha, tsawon lokacin magani...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditPrescription(false);
                    setEditingPrescription(null);
                  }}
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
                  type="button"
                  onClick={() => {
                    if (window.confirm(currentLanguage === 'french' ? 'Supprimer cette ordonnance?' : 'Share wannan magani?')) {
                      handleDeletePrescription(editingPrescription);
                      setShowEditPrescription(false);
                      setEditingPrescription(null);
                    }
                  }}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #ef4444',
                    borderRadius: '6px',
                    backgroundColor: '#fef2f2',
                    color: '#ef4444',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                </button>
                
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '6px',
                    backgroundColor: '#7c3aed',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Sauvegarder' : 'Ajiye'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Details Modal */}
      {showAppointmentDetails && selectedAppointment && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                📅 {currentLanguage === 'french' ? 'Détails du Rendez-vous' : 'Cikakkun Bayanan Aloka'}
              </h2>
              <button
                onClick={() => setShowAppointmentDetails(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', background: '#f0f9ff', borderRadius: '8px' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: selectedAppointment.priority === 'urgent' ? '#fef2f2' : '#f0fdf4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  {selectedAppointment.priority === 'urgent' ? '🚨' : '📅'}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#1f2937' }}>
                    {selectedAppointment.appointmentNumber}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    {selectedAppointment.serviceName}
                  </p>
                </div>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  👤 {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {selectedAppointment.patientName}
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  👨‍⚕️ {currentLanguage === 'french' ? 'Médecin' : 'Likita'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {selectedAppointment.doctorName}
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📅 {currentLanguage === 'french' ? 'Date & Heure' : 'Kwana da Lokaci'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {new Date(selectedAppointment.appointmentDate).toLocaleDateString('fr-FR')} à {new Date(selectedAppointment.appointmentDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  💰 {currentLanguage === 'french' ? 'Coût' : 'Farashi'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {selectedAppointment.totalCost} CFA
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📋 {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                </h4>
                <span style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: selectedAppointment.status === 'completed' ? '#dcfce7' : 
                            selectedAppointment.status === 'confirmed' ? '#dbeafe' : 
                            selectedAppointment.status === 'cancelled' ? '#fef2f2' : '#fff7ed',
                  color: selectedAppointment.status === 'completed' ? '#15803d' : 
                        selectedAppointment.status === 'confirmed' ? '#1d4ed8' : 
                        selectedAppointment.status === 'cancelled' ? '#dc2626' : '#ea580c'
                }}>
                  {selectedAppointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                  selectedAppointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                  selectedAppointment.status === 'cancelled' ? (currentLanguage === 'french' ? 'Annulé' : 'An soke') :
                  (currentLanguage === 'french' ? 'Programmé' : 'An shirya')}
                </span>
              </div>

              {selectedAppointment.notes && (
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                    📝 {currentLanguage === 'french' ? 'Notes' : 'Bayanai'}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#1f2937', padding: '12px', background: '#f9fafb', borderRadius: '8px', margin: 0 }}>
                    {selectedAppointment.notes}
                  </p>
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => handlePrint('appointment', selectedAppointment)}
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
                  gap: '8px'
                }}
              >
                🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
              </button>
              <button
                onClick={() => {
                  setShowAppointmentDetails(false);
                  handleEditAppointment(selectedAppointment);
                }}
                style={{
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
              </button>
              <button
                onClick={() => setShowAppointmentDetails(false)}
                style={{
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                {currentLanguage === 'french' ? 'Fermer' : 'Rufe'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Details Modal */}
      {showPrescriptionDetails && selectedPrescription && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                💊 {currentLanguage === 'french' ? 'Détails de l\'Ordonnance' : 'Cikakkun Bayanan Magani'}
              </h2>
              <button
                onClick={() => setShowPrescriptionDetails(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', background: '#faf5ff', borderRadius: '8px' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: selectedPrescription.status === 'dispensed' ? '#dcfce7' : '#fff7ed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  💊
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#1f2937' }}>
                    {selectedPrescription.id}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    {selectedPrescription.date}
                  </p>
                </div>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  👤 {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {selectedPrescription.patient}
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  👨‍⚕️ {currentLanguage === 'french' ? 'Médecin' : 'Likita'}
                </h4>
                <p style={{ fontSize: '16px', color: '#1f2937', fontWeight: '500' }}>
                  {selectedPrescription.doctor}
                </p>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  💊 {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedPrescription.medications.map((med: string, index: number) => (
                    <div key={index} style={{
                      padding: '12px',
                      background: '#f3f4f6',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#374151'
                    }}>
                      💊 {med}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                  📋 {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                </h4>
                <span style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: selectedPrescription.status === 'dispensed' ? '#dcfce7' : '#fff7ed',
                  color: selectedPrescription.status === 'dispensed' ? '#15803d' : '#ea580c'
                }}>
                  {selectedPrescription.status === 'dispensed' 
                    ? (currentLanguage === 'french' ? 'Dispensée' : 'An bayar')
                    : (currentLanguage === 'french' ? 'En attente' : 'Ana jira')
                  }
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => window.print()}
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
                  gap: '8px'
                }}
              >
                🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
              </button>
              <button
                onClick={() => {
                  setShowPrescriptionDetails(false);
                  handleEditPrescription(selectedPrescription);
                }}
                style={{
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
              </button>
              <button
                onClick={() => setShowPrescriptionDetails(false)}
                style={{
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                {currentLanguage === 'french' ? 'Fermer' : 'Rufe'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Form */}
      {showAppointmentForm && (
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
              📅 {currentLanguage === 'french' ? 'Nouveau Rendez-vous' : 'Sabon Aloka'}
            </h2>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              
              const newAppointmentData = {
                patientName: formData.get('patientName') as string,
                doctorName: formData.get('doctorName') as string,
                serviceName: formData.get('serviceName') as string,
                appointmentDate: formData.get('appointmentDate') as string,
                status: 'scheduled' as const,
                priority: formData.get('priority') as 'normal' | 'high' | 'urgent',
                totalCost: Number(formData.get('totalCost')),
                duration: Number(formData.get('duration') || 60),
                notes: formData.get('notes') as string || undefined
              };
              
              handleAddAppointment(newAppointmentData);
              setShowAppointmentForm(false);
            }}>
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Patient Information */}
                <div style={{ background: '#f0f9ff', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    👤 {currentLanguage === 'french' ? 'Informations Patient' : 'Bayanan Majiyyaci'}
                  </h3>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                      {currentLanguage === 'french' ? 'Nom du Patient *' : 'Sunan Majiyyaci *'}
                    </label>
                    <input
                      type="text"
                      name="patientName"
                      required
                      placeholder={currentLanguage === 'french' ? 'Nom complet du patient' : 'Cikakken sunan majiyyaci'}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '16px'
                      }}
                    />
                  </div>
                </div>

                {/* Appointment Details */}
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                    📋 {currentLanguage === 'french' ? 'Détails du Rendez-vous' : 'Cikakkun Bayanan Aloka'}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Médecin *' : 'Likita *'}
                      </label>
                      <select
                        name="doctorName"
                        required
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Dr. Mamadou Diallo">Dr. Mamadou Diallo</option>
                        <option value="Dr. Fatima Ousmane">Dr. Fatima Ousmane</option>
                        <option value="Dr. Ali Hassan">Dr. Ali Hassan</option>
                        <option value="Dr. Zeinab Moussa">Dr. Zeinab Moussa</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Service *' : 'Sabis *'}
                      </label>
                      <select
                        name="serviceName"
                        required
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="Consultation générale">Consultation générale</option>
                        <option value="Pédiatrie">Pédiatrie</option>
                        <option value="Gynécologie">Gynécologie</option>
                        <option value="Cardiologie">Cardiologie</option>
                        <option value="Dermatologie">Dermatologie</option>
                        <option value="Ophtalmologie">Ophtalmologie</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Date et Heure *' : 'Kwana da Lokaci *'}
                      </label>
                      <input
                        type="datetime-local"
                        name="appointmentDate"
                        required
                        min={new Date().toISOString().slice(0, 16)}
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
                        {currentLanguage === 'french' ? 'Priorité' : 'Muhimmanci'}
                      </label>
                      <select
                        name="priority"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="normal">{currentLanguage === 'french' ? 'Normal' : 'Na yau da yau'}</option>
                        <option value="high">{currentLanguage === 'french' ? 'Élevée' : 'Mai girma'}</option>
                        <option value="urgent">{currentLanguage === 'french' ? 'Urgent' : 'Gaggawa'}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                        {currentLanguage === 'french' ? 'Coût (CFA) *' : 'Farashi (CFA) *'}
                      </label>
                      <input
                        type="number"
                        name="totalCost"
                        required
                        min="1000"
                        step="500"
                        placeholder="15000"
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
                        {currentLanguage === 'french' ? 'Durée (minutes)' : 'Tsawon lokaci (minutes)'}
                      </label>
                      <select
                        name="duration"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                      >
                        <option value="30">30 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="60">60 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="90">90 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                        <option value="120">120 {currentLanguage === 'french' ? 'minutes' : 'minti'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    📝 {currentLanguage === 'french' ? 'Notes (optionnel)' : 'Bayanai (na zaɓi)'}
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    placeholder={currentLanguage === 'french' ? 'Notes additionnelles...' : 'Ƙarin bayanai...'}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '32px', justifyContent: 'flex-end' }}>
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
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  ✅ {currentLanguage === 'french' ? 'Créer Rendez-vous' : 'Kirkiro Aloka'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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