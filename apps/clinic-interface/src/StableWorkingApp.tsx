import React, { useState, useEffect, useRef } from 'react';
import PharmacyManagementAdmin from './components/PharmacyManagementAdmin';
import UserManagementAdmin from './components/UserManagementAdmin';
import ClinicManagementAdmin from './components/ClinicManagementAdmin';

// Types for data management
interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: 'M' | 'F';
  region: string;
  department: string;
  medicalHistory: string[];
  createdAt: Date;
}

interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  service: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
}

interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  diagnosis: string;
  doctorName: string;
  createdAt: Date;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const StableWorkingApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'ussd' | 'payments' | 'admin' | 'prescriptions' | 'pharmacy' | 'reports' | 'settings'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [adminTab, setAdminTab] = useState<'overview' | 'users' | 'clinics' | 'pharmacies' | 'settings' | 'audit'>('overview');
  const [ussdActive, setUssdActive] = useState(false);
  const [ussdInput, setUssdInput] = useState('');
  const [ussdScreen, setUssdScreen] = useState('');

  // Notification system state
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'n1',
      type: 'info',
      title: currentLanguage === 'french' ? 'Bienvenue dans SahaCare' : 'Maraba da zuwa SahaCare',
      message: currentLanguage === 'french' ? 'Système de santé optimisé pour Niger' : 'Tsarin lafiya na Niger',
      timestamp: new Date(),
      read: false
    }
  ]);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  
  // Advanced UI features
  const notificationRef = useRef<HTMLDivElement>(null);
  
  // Close notification panel on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotificationPanel(false);
      }
    };

    if (showNotificationPanel) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotificationPanel]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      // Ctrl+/ or Cmd+/ to toggle notifications
      if ((event.ctrlKey || event.metaKey) && event.key === '/') {
        event.preventDefault();
        setShowNotificationPanel(!showNotificationPanel);
      }
      
      // Escape to close notification panel
      if (event.key === 'Escape' && showNotificationPanel) {
        setShowNotificationPanel(false);
      }
    };

    document.addEventListener('keydown', handleKeyboard);
    return () => document.removeEventListener('keydown', handleKeyboard);
  }, [showNotificationPanel]);


  // Welcome notification for new users
  useEffect(() => {
    const hasShownWelcome = localStorage.getItem('sahacare-welcome-shown');
    if (!hasShownWelcome) {
      setTimeout(() => {
        addNotification('info',
          currentLanguage === 'french' ? 'Bienvenue dans SahaCare!' : 'Maraba da zuwa SahaCare!',
          currentLanguage === 'french' 
            ? 'Système de gestion de santé pour le Niger. Utilisez Ctrl+/ pour les notifications.'
            : 'Tsarin sarrafa lafiya na Niger. Yi amfani da Ctrl+/ don sanarwa.',
          {
            label: currentLanguage === 'french' ? 'Commencer' : 'Fara',
            onClick: () => {
              setCurrentView('dashboard');
              localStorage.setItem('sahacare-welcome-shown', 'true');
            }
          }
        );
      }, 2000);
    }
  }, [currentLanguage]);

  // Data management state - Initialize with mock data
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: 'p1',
      name: 'Aminatou Abdou',
      phone: '+227 9123 4567',
      age: 32,
      gender: 'F',
      region: 'Niamey',
      department: 'Niamey I',
      medicalHistory: ['Hypertension', 'Diabète type 2'],
      createdAt: new Date('2024-01-15')
    },
    {
      id: 'p2',
      name: 'Ibrahim Mahaman',
      phone: '+227 9234 5678',
      age: 45,
      gender: 'M',
      region: 'Maradi',
      department: 'Maradi I',
      medicalHistory: ['Paludisme récurrent'],
      createdAt: new Date('2024-02-10')
    }
  ]);
  
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 'a1',
      patientId: 'p1',
      patientName: 'Aminatou Abdou',
      date: '2024-03-15',
      time: '10:00',
      service: 'Consultation générale',
      status: 'scheduled',
      createdAt: new Date('2024-03-01')
    },
    {
      id: 'a2',
      patientId: 'p2',
      patientName: 'Ibrahim Mahaman',
      date: '2024-03-15',
      time: '14:30',
      service: 'Contrôle diabète',
      status: 'confirmed',
      createdAt: new Date('2024-03-02')
    }
  ]);
  
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
    {
      id: 'pr1',
      patientId: 'p1',
      patientName: 'Aminatou Abdou',
      medications: [
        { name: 'Paracétamol', dosage: '500mg', frequency: '3 fois/jour', duration: '5 jours' },
        { name: 'Amoxicilline', dosage: '250mg', frequency: '2 fois/jour', duration: '7 jours' }
      ],
      diagnosis: 'Infection respiratoire',
      doctorName: 'Dr. Moussa Sanoussi',
      createdAt: new Date('2024-03-10')
    }
  ]);
  
  // Form state
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [editingPrescription, setEditingPrescription] = useState<Prescription | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Advanced features state
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [filterRegion, setFilterRegion] = useState<string>('');
  const [filterGender, setFilterGender] = useState<'all' | 'M' | 'F'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'age' | 'date'>('name');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Admin system state
  const [systemSettings, setSystemSettings] = useState({
    autoBackup: true,
    maintenanceMode: false,
    maxAppointmentsPerDay: 50,
    appointmentDuration: 30,
    workingHours: { start: '08:00', end: '17:00' },
    emergencyContact: '+227 90 12 34 56',
    clinicName: 'Centre de Santé SahaCare',
    dataRetentionDays: 2555 // 7 years
  });

  const [auditLogs, setAuditLogs] = useState([
    {
      id: '1',
      action: 'PATIENT_CREATED',
      user: 'Admin',
      details: 'Nouveau patient: Aminatou Abdou',
      timestamp: new Date(),
      ip: '192.168.1.100'
    },
    {
      id: '2', 
      action: 'APPOINTMENT_UPDATED',
      user: 'Dr. Moussa',
      details: 'RDV modifié: Ibrahim Mahaman',
      timestamp: new Date(Date.now() - 3600000),
      ip: '192.168.1.101'
    }
  ]);

  // Action handlers for buttons
  const handleAlert = (message: string) => {
    alert(message);
  };

  const handleConfirm = (message: string, action: string) => {
    if (window.confirm(message)) {
      handleSuccess(`${action} effectué avec succès!`);
    }
  };

  // Modern notification system
  const addNotification = (type: Notification['type'], title: string, message: string, action?: Notification['action']) => {
    const notification: Notification = {
      id: `n-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      timestamp: new Date(),
      read: false,
      action
    };
    setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Keep max 50 notifications
    
    // Auto-remove success notifications after 5 seconds
    if (type === 'success') {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 5000);
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const removeNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Enhanced action handlers with notifications
  const handleSuccess = (message: string) => {
    addNotification('success', 
      currentLanguage === 'french' ? 'Succès' : 'Nasara',
      message
    );
  };

  const handleError = (message: string) => {
    addNotification('error',
      currentLanguage === 'french' ? 'Erreur' : 'Kuskure', 
      message
    );
  };

  const handleInfo = (message: string) => {
    addNotification('info',
      currentLanguage === 'french' ? 'Information' : 'Sanarwa',
      message
    );
  };

  const handleWarning = (message: string) => {
    addNotification('warning',
      currentLanguage === 'french' ? 'Attention' : 'Hankali',
      message
    );
  };

  // Simulated real-time system notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const hour = new Date().getHours();
      const minutes = new Date().getMinutes();
      
      // Prayer time notifications (example times)
      if (hour === 12 && minutes === 0) {
        addNotification('info',
          currentLanguage === 'french' ? 'Heure de prière' : 'Lokacin Sallah',
          currentLanguage === 'french' ? 'Prière de Zuhr - 12h00' : 'Sallar Zuhr - 12:00'
        );
      }
      
      // System health check (every hour)
      if (minutes === 0) {
        const systemHealthy = Math.random() > 0.1; // 90% chance of healthy
        if (!systemHealthy) {
          addNotification('warning',
            currentLanguage === 'french' ? 'Alerte Système' : 'Faɗakarwar Tsarin',
            currentLanguage === 'french' ? 'Vérification des services recommandée' : 'Ana bukata a duba ayyukan tsarin'
          );
        }
      }
      
      // Appointment reminders (every 30 minutes during working hours)
      if (hour >= 8 && hour <= 17 && (minutes === 0 || minutes === 30)) {
        const upcomingAppointments = appointments.filter(apt => {
          const today = new Date().toISOString().split('T')[0];
          return apt.date === today && apt.status === 'scheduled';
        });
        
        if (upcomingAppointments.length > 0) {
          addNotification('info',
            currentLanguage === 'french' ? 'Rendez-vous à venir' : 'Aloka na gaba',
            currentLanguage === 'french' 
              ? `${upcomingAppointments.length} RDV aujourd'hui` 
              : `Aloka ${upcomingAppointments.length} a yau`,
            {
              label: currentLanguage === 'french' ? 'Voir' : 'Duba',
              onClick: () => setCurrentView('appointments')
            }
          );
        }
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [appointments, currentLanguage]);

  // CRUD Functions for Patients
  const addPatient = (patientData: Omit<Patient, 'id' | 'createdAt'>) => {
    const newPatient: Patient = {
      ...patientData,
      id: 'p' + Date.now(),
      createdAt: new Date()
    };
    setPatients(prev => [...prev, newPatient]);
    setShowPatientForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Patient ajouté avec succès!' : 'An kara majiyyaci cikin nasara!');
  };

  const updatePatient = (id: string, patientData: Omit<Patient, 'id' | 'createdAt'>) => {
    setPatients(prev => prev.map(p => 
      p.id === id ? { ...patientData, id, createdAt: p.createdAt } : p
    ));
    setEditingPatient(null);
    setShowPatientForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Patient modifié avec succès!' : 'An gyara majiyyaci cikin nasara!');
  };

  const deletePatient = (id: string) => {
    const patient = patients.find(p => p.id === id);
    if (patient && window.confirm(
      currentLanguage === 'french' 
        ? `Supprimer le patient ${patient.name}?` 
        : `Share majiyyaci ${patient.name}?`
    )) {
      setPatients(prev => prev.filter(p => p.id !== id));
      setAppointments(prev => prev.filter(a => a.patientId !== id));
      setPrescriptions(prev => prev.filter(pr => pr.patientId !== id));
      handleSuccess(currentLanguage === 'french' ? 'Patient supprimé!' : 'An share majiyyaci!');
    }
  };

  // CRUD Functions for Appointments
  const addAppointment = (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppointment: Appointment = {
      ...appointmentData,
      id: 'a' + Date.now(),
      createdAt: new Date()
    };
    setAppointments(prev => [...prev, newAppointment]);
    setShowAppointmentForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Rendez-vous ajouté avec succès!' : 'An kara aloka cikin nasara!');
  };

  const updateAppointment = (id: string, appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    setAppointments(prev => prev.map(a => 
      a.id === id ? { ...appointmentData, id, createdAt: a.createdAt } : a
    ));
    setEditingAppointment(null);
    setShowAppointmentForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Rendez-vous modifié avec succès!' : 'An gyara aloka cikin nasara!');
  };

  const deleteAppointment = (id: string) => {
    const appointment = appointments.find(a => a.id === id);
    if (appointment && window.confirm(
      currentLanguage === 'french' 
        ? `Supprimer le RDV de ${appointment.patientName}?` 
        : `Share aloka na ${appointment.patientName}?`
    )) {
      setAppointments(prev => prev.filter(a => a.id !== id));
      handleSuccess(currentLanguage === 'french' ? 'Rendez-vous supprimé!' : 'An share aloka!');
    }
  };

  // CRUD Functions for Prescriptions  
  const addPrescription = (prescriptionData: Omit<Prescription, 'id' | 'createdAt'>) => {
    const newPrescription: Prescription = {
      ...prescriptionData,
      id: 'pr' + Date.now(),
      createdAt: new Date()
    };
    setPrescriptions(prev => [...prev, newPrescription]);
    setShowPrescriptionForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Ordonnance ajoutée avec succès!' : 'An kara magani cikin nasara!');
  };

  const updatePrescription = (id: string, prescriptionData: Omit<Prescription, 'id' | 'createdAt'>) => {
    setPrescriptions(prev => prev.map(pr => 
      pr.id === id ? { ...prescriptionData, id, createdAt: pr.createdAt } : pr
    ));
    setEditingPrescription(null);
    setShowPrescriptionForm(false);
    handleSuccess(currentLanguage === 'french' ? 'Ordonnance modifiée avec succès!' : 'An gyara magani cikin nasara!');
  };

  const deletePrescription = (id: string) => {
    const prescription = prescriptions.find(pr => pr.id === id);
    if (prescription && window.confirm(
      currentLanguage === 'french' 
        ? `Supprimer l'ordonnance de ${prescription.patientName}?` 
        : `Share magani na ${prescription.patientName}?`
    )) {
      setPrescriptions(prev => prev.filter(pr => pr.id !== id));
      handleSuccess(currentLanguage === 'french' ? 'Ordonnance supprimée!' : 'An share magani!');
    }
  };

  // Advanced Features Functions
  const exportPatientsToCSV = () => {
    const headers = ['ID', 'Nom', 'Téléphone', 'Âge', 'Genre', 'Région', 'Département', 'Historique médical'];
    const csvData = patients.map(patient => [
      patient.id,
      patient.name,
      patient.phone,
      patient.age.toString(),
      patient.gender,
      patient.region,
      patient.department,
      patient.medicalHistory.join('; ')
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patients_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    handleSuccess(currentLanguage === 'french' ? 'Export CSV terminé!' : 'An gama export CSV!');
  };

  const bulkDeletePatients = () => {
    if (selectedPatients.length === 0) {
      handleWarning(currentLanguage === 'french' ? 'Aucun patient sélectionné' : 'Ba a zaɓi majiyyaci ba');
      return;
    }
    
    if (window.confirm(
      currentLanguage === 'french'
        ? `Supprimer ${selectedPatients.length} patients sélectionnés?`
        : `Share majiyyaci ${selectedPatients.length} da aka zaɓa?`
    )) {
      setPatients(prev => prev.filter(p => !selectedPatients.includes(p.id)));
      setSelectedPatients([]);
      handleSuccess(currentLanguage === 'french' ? 'Patients supprimés!' : 'An share marasa lafiya!');
    }
  };

  const togglePatientSelection = (patientId: string) => {
    setSelectedPatients(prev => 
      prev.includes(patientId) 
        ? prev.filter(id => id !== patientId)
        : [...prev, patientId]
    );
  };

  const selectAllPatients = () => {
    const filteredPatients = getFilteredPatients();
    setSelectedPatients(filteredPatients.map(p => p.id));
  };

  const deselectAllPatients = () => {
    setSelectedPatients([]);
  };

  const getFilteredPatients = () => {
    let filtered = patients.filter(patient => {
      const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.phone.includes(searchTerm);
      const matchesRegion = !filterRegion || patient.region === filterRegion;
      const matchesGender = filterGender === 'all' || patient.gender === filterGender;
      
      return matchesSearch && matchesRegion && matchesGender;
    });

    // Sort patients
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'age':
          return b.age - a.age;
        case 'date':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  };

  const handleNavigation = (section: string) => {
    setCurrentView(section as any);
  };

  // Form Components
  const PatientForm = () => {
    const [formData, setFormData] = useState<Omit<Patient, 'id' | 'createdAt'>>({
      name: editingPatient?.name || '',
      phone: editingPatient?.phone || '',
      age: editingPatient?.age || 0,
      gender: editingPatient?.gender || 'M',
      region: editingPatient?.region || 'Niamey',
      department: editingPatient?.department || '',
      medicalHistory: editingPatient?.medicalHistory || []
    });

    const regions = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'];

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingPatient) {
        updatePatient(editingPatient.id, formData);
      } else {
        addPatient(formData);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h3 className="text-xl font-bold mb-4">
            {editingPatient 
              ? (currentLanguage === 'french' ? 'Modifier Patient' : 'Gyara Majiyyaci')
              : (currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci')
            }
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Nom complet' : 'Cikakken suna'}
              </label>
              <input
                type="text"
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Téléphone' : 'Waya'}
              </label>
              <input
                type="tel"
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Âge' : 'Shekaru'}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="120"
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.age}
                  onChange={(e) => setFormData(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Genre' : 'Jinsi'}
                </label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.gender}
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as 'M' | 'F' }))}
                >
                  <option value="M">{currentLanguage === 'french' ? 'Homme' : 'Namiji'}</option>
                  <option value="F">{currentLanguage === 'french' ? 'Femme' : 'Mace'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Région' : 'Lardi'}
              </label>
              <select
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.region}
                onChange={(e) => setFormData(prev => ({ ...prev, region: e.target.value }))}
              >
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Département' : 'Gunduma'}
              </label>
              <input
                type="text"
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              >
                {editingPatient 
                  ? (currentLanguage === 'french' ? 'Modifier' : 'Gyara')
                  : (currentLanguage === 'french' ? 'Ajouter' : 'Ƙara')
                }
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPatientForm(false);
                  setEditingPatient(null);
                }}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
              >
                {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const AppointmentForm = () => {
    const [formData, setFormData] = useState<Omit<Appointment, 'id' | 'createdAt'>>({
      patientId: editingAppointment?.patientId || '',
      patientName: editingAppointment?.patientName || '',
      date: editingAppointment?.date || '',
      time: editingAppointment?.time || '',
      service: editingAppointment?.service || '',
      status: editingAppointment?.status || 'scheduled',
      notes: editingAppointment?.notes || ''
    });

    const services = [
      'Consultation générale', 'Contrôle', 'Vaccination', 'Chirurgie mineure', 
      'Examen médical', 'Consultation spécialisée', 'Urgence'
    ];

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingAppointment) {
        updateAppointment(editingAppointment.id, formData);
      } else {
        addAppointment(formData);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h3 className="text-xl font-bold mb-4">
            {editingAppointment 
              ? (currentLanguage === 'french' ? 'Modifier RDV' : 'Gyara Aloka')
              : (currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka')
            }
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
              </label>
              <select
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.patientId}
                onChange={(e) => {
                  const selectedPatient = patients.find(p => p.id === e.target.value);
                  setFormData(prev => ({ 
                    ...prev, 
                    patientId: e.target.value,
                    patientName: selectedPatient?.name || ''
                  }));
                }}
              >
                <option value="">
                  {currentLanguage === 'french' ? 'Sélectionner un patient' : 'Zaɓi majiyyaci'}
                </option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>{patient.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Date' : 'Kwanan wata'}
                </label>
                <input
                  type="date"
                  required
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Heure' : 'Lokaci'}
                </label>
                <input
                  type="time"
                  required
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Service' : 'Sabis'}
              </label>
              <select
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.service}
                onChange={(e) => setFormData(prev => ({ ...prev, service: e.target.value }))}
              >
                <option value="">
                  {currentLanguage === 'french' ? 'Sélectionner un service' : 'Zaɓi sabis'}
                </option>
                {services.map(service => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
              </label>
              <select
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
              >
                <option value="scheduled">
                  {currentLanguage === 'french' ? 'Programmé' : 'An shirya'}
                </option>
                <option value="confirmed">
                  {currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar'}
                </option>
                <option value="completed">
                  {currentLanguage === 'french' ? 'Terminé' : 'An gama'}
                </option>
                <option value="cancelled">
                  {currentLanguage === 'french' ? 'Annulé' : 'An soke'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Notes' : 'Bayanai'}
              </label>
              <textarea
                className="w-full border rounded-lg px-3 py-2 h-20"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder={currentLanguage === 'french' ? 'Notes optionnelles...' : 'Bayanai na zaɓi...'}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              >
                {editingAppointment 
                  ? (currentLanguage === 'french' ? 'Modifier' : 'Gyara')
                  : (currentLanguage === 'french' ? 'Ajouter' : 'Ƙara')
                }
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAppointmentForm(false);
                  setEditingAppointment(null);
                }}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
              >
                {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const PrescriptionForm = () => {
    const [formData, setFormData] = useState<Omit<Prescription, 'id' | 'createdAt'>>({
      patientId: editingPrescription?.patientId || '',
      patientName: editingPrescription?.patientName || '',
      medications: editingPrescription?.medications || [{ name: '', dosage: '', frequency: '', duration: '' }],
      diagnosis: editingPrescription?.diagnosis || '',
      doctorName: editingPrescription?.doctorName || 'Dr. Moussa Sanoussi'
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingPrescription) {
        updatePrescription(editingPrescription.id, formData);
      } else {
        addPrescription(formData);
      }
    };

    const addMedication = () => {
      setFormData(prev => ({
        ...prev,
        medications: [...prev.medications, { name: '', dosage: '', frequency: '', duration: '' }]
      }));
    };

    const removeMedication = (index: number) => {
      setFormData(prev => ({
        ...prev,
        medications: prev.medications.filter((_, i) => i !== index)
      }));
    };

    const updateMedication = (index: number, field: keyof Prescription['medications'][0], value: string) => {
      setFormData(prev => ({
        ...prev,
        medications: prev.medications.map((med, i) => 
          i === index ? { ...med, [field]: value } : med
        )
      }));
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <h3 className="text-xl font-bold mb-4">
            {editingPrescription 
              ? (currentLanguage === 'french' ? 'Modifier Ordonnance' : 'Gyara Magani')
              : (currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani')
            }
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.patientId}
                  onChange={(e) => {
                    const selectedPatient = patients.find(p => p.id === e.target.value);
                    setFormData(prev => ({ 
                      ...prev, 
                      patientId: e.target.value,
                      patientName: selectedPatient?.name || ''
                    }));
                  }}
                >
                  <option value="">
                    {currentLanguage === 'french' ? 'Sélectionner un patient' : 'Zaɓi majiyyaci'}
                  </option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLanguage === 'french' ? 'Docteur' : 'Likita'}
                </label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-lg px-3 py-2"
                  value={formData.doctorName}
                  onChange={(e) => setFormData(prev => ({ ...prev, doctorName: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {currentLanguage === 'french' ? 'Diagnostic' : 'Ganewar Cuta'}
              </label>
              <textarea
                required
                className="w-full border rounded-lg px-3 py-2 h-20"
                value={formData.diagnosis}
                onChange={(e) => setFormData(prev => ({ ...prev, diagnosis: e.target.value }))}
                placeholder={currentLanguage === 'french' ? 'Diagnostic médical...' : 'Ganewar cuta...'}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium">
                  {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
                </label>
                <button
                  type="button"
                  onClick={addMedication}
                  className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                >
                  + {currentLanguage === 'french' ? 'Ajouter' : 'Ƙara'}
                </button>
              </div>
              
              {formData.medications.map((medication, index) => (
                <div key={index} className="border rounded-lg p-3 mb-3 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">
                      {currentLanguage === 'french' ? 'Médicament' : 'Magani'} {index + 1}
                    </span>
                    {formData.medications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedication(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      type="text"
                      required
                      placeholder={currentLanguage === 'french' ? 'Nom du médicament' : 'Sunan magani'}
                      className="border rounded px-2 py-1"
                      value={medication.name}
                      onChange={(e) => updateMedication(index, 'name', e.target.value)}
                    />
                    <input
                      type="text"
                      required
                      placeholder={currentLanguage === 'french' ? 'Dosage (ex: 500mg)' : 'Adadi (misali: 500mg)'}
                      className="border rounded px-2 py-1"
                      value={medication.dosage}
                      onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder={currentLanguage === 'french' ? 'Fréquence (ex: 2x/jour)' : 'Sau da sau (misali: 2x/rana)'}
                      className="border rounded px-2 py-1"
                      value={medication.frequency}
                      onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                    />
                    <input
                      type="text"
                      required
                      placeholder={currentLanguage === 'french' ? 'Durée (ex: 7 jours)' : 'Tsawon lokaci (misali: kwana 7)'}
                      className="border rounded px-2 py-1"
                      value={medication.duration}
                      onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              >
                {editingPrescription 
                  ? (currentLanguage === 'french' ? 'Modifier' : 'Gyara')
                  : (currentLanguage === 'french' ? 'Ajouter' : 'Ƙara')
                }
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPrescriptionForm(false);
                  setEditingPrescription(null);
                }}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
              >
                {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // USSD functions

  const endUSSD = () => {
    setUssdActive(false);
    setUssdScreen('');
    setUssdInput('');
  };

  const handleUSSDInput = (value: string) => {
    setUssdInput(value);
    // Simulate USSD navigation
    switch (ussdScreen) {
      case 'main':
        if (value === '1') {
          setUssdScreen('appointment');
        } else if (value === '2') {
          setUssdScreen('view_appointments');
        }
        break;
      case 'appointment':
        if (value === '1') {
          setUssdScreen('confirm');
        }
        break;
      default:
        break;
    }
  };


  const translations = {
    french: {
      dashboard: 'Tableau de bord',
      patients: 'Patients',
      appointments: 'Rendez-vous',
      ussd: 'USSD',
      payments: 'Paiements',
      admin: 'Administration',
      prescriptions: 'Ordonnances',
      pharmacy: 'Pharmacie',
      reports: 'Rapports',
      settings: 'Paramètres',
      welcome: '🏥 Bienvenue sur SahaCare!',
      menu: 'Choisissez votre service:',
      appointment: 'Prendre RDV',
      viewAppointments: 'Voir mes RDV',
      info: 'Informations',
      quit: 'Quitter',
      totalPatients: 'Patients totaux',
      todayAppointments: 'RDV aujourd\'hui',
      monthlyRevenue: 'Revenus mensuels',
      confirmed: 'Confirmé',
      pending: 'En attente',
      completed: 'Terminé',
      startTest: 'Démarrer test USSD',
      endTest: 'Terminer test'
    },
    hausa: {
      dashboard: 'Dashboard',
      patients: 'Marauta',
      appointments: 'Aloka',
      ussd: 'USSD',
      payments: 'Biyan kuɗi',
      admin: 'Gudanarwa',
      prescriptions: 'Magunguna',
      pharmacy: 'Magunguna',
      reports: 'Rahotanni',
      settings: 'Saituna',
      welcome: '🏥 Barka da zuwa SahaCare!',
      menu: 'Zaɓi abin da kuke bukata:',
      appointment: 'Ajiye Aloka',
      viewAppointments: 'Duba Aloka',
      info: 'Bayani',
      quit: 'Fita',
      totalPatients: 'Marauta duka',
      todayAppointments: 'Aloka yau',
      monthlyRevenue: 'Kudaden watan',
      confirmed: 'An tabbatar',
      pending: 'Jira',
      completed: 'An gama',
      startTest: 'Fara gwajin USSD',
      endTest: 'Kare gwajin'
    }
  };

  const t = translations[currentLanguage];

  const startUSSD = () => {
    setUssdActive(true);
    setUssdScreen(`${t.welcome}\n\n${t.menu}\n1. ${t.appointment}\n2. ${t.viewAppointments}\n3. ${t.info}\n0. ${t.quit}`);
    setUssdInput('');
  };

  const processUSSD = (input: string) => {
    if (input === '0') {
      setUssdActive(false);
      return;
    }
    
    if (input === '1') {
      setUssdScreen(`${t.appointment}\n\n1. Consultation générale\n2. Pédiatrie\n3. Gynécologie\n4. Cardiologie\n5. Vaccination\n6. Urgence\n9. Retour\n0. ${t.quit}`);
    } else if (input === '2') {
      setUssdScreen('Fonctionnalité en développement\n\n9. Retour\n0. Quitter');
    } else if (input === '9') {
      setUssdScreen(`${t.welcome}\n\n${t.menu}\n1. ${t.appointment}\n2. ${t.viewAppointments}\n3. ${t.info}\n0. ${t.quit}`);
    } else {
      setUssdScreen(`${t.welcome}\n\n${t.menu}\n1. ${t.appointment}\n2. ${t.viewAppointments}\n3. ${t.info}\n0. ${t.quit}`);
    }
    
    setUssdInput('');
  };

  const handleUSSDKey = (key: string) => {
    if (key === 'SEND') {
      processUSSD(ussdInput);
    } else if (key === 'CLEAR') {
      setUssdInput('');
    } else if (key === 'END') {
      setUssdActive(false);
    } else {
      setUssdInput(prev => prev + key);
    }
  };

  const renderDashboard = () => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    
    // Advanced real-time analytics
    const todayAppointments = appointments.filter(apt => apt.date === today);
    const confirmedTodayAppointments = todayAppointments.filter(apt => apt.status === 'confirmed');
    const completedAppointments = appointments.filter(apt => apt.status === 'completed');
    const pendingAppointments = todayAppointments.filter(apt => apt.status === 'scheduled');
    const cancelledAppointments = appointments.filter(apt => apt.status === 'cancelled');
    
    // Patient analytics
    const activePatients = patients.length;
    const newPatientsThisMonth = patients.filter(patient => {
      const patientDate = new Date(patient.createdAt);
      return patientDate.getMonth() === now.getMonth() && patientDate.getFullYear() === now.getFullYear();
    }).length;
    
    // Prescription analytics
    const activePrescriptions = prescriptions.length;
    const todayPrescriptions = prescriptions.filter(presc => 
      new Date(presc.createdAt).toISOString().split('T')[0] === today
    );
    
    // Revenue calculations
    const consultationPrice = 15000; // CFA
    const todayRevenue = completedAppointments.filter(apt => apt.date === today).length * consultationPrice;
    const monthlyRevenue = completedAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === now.getMonth() && aptDate.getFullYear() === now.getFullYear();
    }).length * consultationPrice;
    
    // System health metrics
    const systemHealth = {
      serverStatus: Math.random() > 0.1 ? 'online' : 'offline',
      networkLatency: Math.floor(Math.random() * 200) + 50,
      activeConnections: Math.floor(Math.random() * 50) + 10,
      dataIntegrity: Math.random() > 0.05 ? 'good' : 'warning'
    };
    
    // Next appointments
    const nextAppointments = todayAppointments
      .filter(apt => apt.status === 'scheduled')
      .sort((a, b) => a.time.localeCompare(b.time))
      .slice(0, 5);
    
    // Quick stats for staff
    const staffMetrics = {
      doctorsActive: 3,
      nursesActive: 5,
      receptionistsActive: 2,
      averageWaitTime: '12 min',
      patientsSatisfaction: 94
    };
    
    // Regional distribution
    const regionStats = patients.reduce((acc, patient) => {
      acc[patient.region] = (acc[patient.region] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Service popularity
    const serviceStats = appointments.reduce((acc, apt) => {
      acc[apt.service] = (acc[apt.service] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topServices = Object.entries(serviceStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    // Age groups
    const ageGroups = patients.reduce((acc, patient) => {
      const age = patient.age;
      if (age < 18) acc.children++;
      else if (age < 60) acc.adults++;
      else acc.seniors++;
      return acc;
    }, { children: 0, adults: 0, seniors: 0 });

    // Critical alerts
    const criticalAlerts = [];
    if (systemHealth.serverStatus === 'offline') {
      criticalAlerts.push({
        type: 'error',
        message: currentLanguage === 'french' ? 'Serveur hors ligne' : 'Server offline'
      });
    }
    if (pendingAppointments.length > 10) {
      criticalAlerts.push({
        type: 'warning', 
        message: currentLanguage === 'french' 
          ? `${pendingAppointments.length} RDV en attente` 
          : `${pendingAppointments.length} appointments pending`
      });
    }
    if (staffMetrics.patientsSatisfaction < 80) {
      criticalAlerts.push({
        type: 'warning',
        message: currentLanguage === 'french' ? 'Satisfaction patients faible' : 'Low patient satisfaction'
      });
    }

    return (
      <div className="space-y-6">
        {/* Main Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">
                  {currentLanguage === 'french' ? "Aujourd'hui" : 'Yau'}
                </p>
                <p className="text-3xl font-bold">{todayAppointments.length}</p>
                <p className="text-blue-100 text-sm">
                  {currentLanguage === 'french' ? 'Rendez-vous' : 'Aloku'}
                </p>
              </div>
              <div className="text-4xl opacity-80">📅</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">
                  {currentLanguage === 'french' ? 'Total Patients' : 'Jimillar Marasa Lafiya'}
                </p>
                <p className="text-3xl font-bold">{activePatients}</p>
                <p className="text-green-100 text-sm">
                  {currentLanguage === 'french' ? 'Enregistrés' : 'Da aka yi rajista'}
                </p>
              </div>
              <div className="text-4xl opacity-80">👥</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">
                  {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}
                </p>
                <p className="text-3xl font-bold">{activePrescriptions}</p>
                <p className="text-purple-100 text-sm">
                  {currentLanguage === 'french' ? 'Actives' : 'Masu aiki'}
                </p>
              </div>
              <div className="text-4xl opacity-80">💊</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">
                  {currentLanguage === 'french' ? 'Taux réussite' : 'Ci gaba'}
                </p>
                <p className="text-3xl font-bold">
                  {appointments.length > 0 ? Math.round((completedAppointments.length / appointments.length) * 100) : 0}%
                </p>
                <p className="text-orange-100 text-sm">
                  {currentLanguage === 'french' ? 'Consultations' : 'Duban lafiya'}
                </p>
              </div>
              <div className="text-4xl opacity-80">📊</div>
            </div>
          </div>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">
                {currentLanguage === 'french' ? "Rendez-vous d'aujourd'hui" : 'Alokun yau'}
              </h3>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {confirmedTodayAppointments.length}/{todayAppointments.length}
              </span>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {todayAppointments.length > 0 ? todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border-l-4 border-blue-500">
                  <div>
                    <p className="font-medium">{appointment.patientName}</p>
                    <p className="text-sm text-gray-600">{appointment.service}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">{appointment.time}</p>
                    <span className={`text-xs px-2 py-1 rounded ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' : 
                      appointment.status === 'completed' ? 'bg-gray-100 text-gray-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {appointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                       appointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                       (currentLanguage === 'french' ? 'En attente' : 'Ana jira')
                      }
                    </span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-6 text-gray-500">
                  <p>{currentLanguage === 'french' ? 'Aucun rendez-vous aujourd\'hui' : 'Babu aloka a yau'}</p>
                </div>
              )}
            </div>
          </div>

          {/* Regional Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">
              {currentLanguage === 'french' ? 'Répartition par région' : 'Rarraba ta yanki'}
            </h3>
            <div className="space-y-3">
              {Object.entries(regionStats)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([region, count]) => {
                  const percentage = activePatients > 0 ? Math.round((count / activePatients) * 100) : 0;
                  return (
                    <div key={region} className="flex items-center justify-between">
                      <span className="font-medium">{region}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-600 w-12">{count} ({percentage}%)</span>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          </div>
        </div>

        {/* Demographics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gender Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              {currentLanguage === 'french' ? 'Répartition par genre' : 'Rarraba ta jinsi'}
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                  {currentLanguage === 'french' ? 'Hommes' : 'Maza'}
                </span>
                <span className="font-bold">{genderStats.M} ({activePatients > 0 ? Math.round((genderStats.M / activePatients) * 100) : 0}%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  <span className="w-3 h-3 bg-pink-500 rounded-full mr-2"></span>
                  {currentLanguage === 'french' ? 'Femmes' : 'Mata'}
                </span>
                <span className="font-bold">{genderStats.F} ({activePatients > 0 ? Math.round((genderStats.F / activePatients) * 100) : 0}%)</span>
              </div>
            </div>
          </div>

          {/* Age Groups */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              {currentLanguage === 'french' ? 'Groupes d\'âge' : 'Rukuni shekaru'}
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>{currentLanguage === 'french' ? 'Enfants (0-17)' : 'Yara (0-17)'}</span>
                <span className="font-bold">{ageGroups.children}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>{currentLanguage === 'french' ? 'Adultes (18-59)' : 'Manya (18-59)'}</span>
                <span className="font-bold">{ageGroups.adults}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>{currentLanguage === 'french' ? 'Seniors (60+)' : 'Dattijai (60+)'}</span>
                <span className="font-bold">{ageGroups.seniors}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              {currentLanguage === 'french' ? 'Actions rapides' : 'Ayyuka masu sauri'}
            </h4>
            <div className="space-y-2">
              <button 
                onClick={() => setCurrentView('patients')}
                className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 p-2 rounded text-left text-sm transition-colors"
              >
                + {currentLanguage === 'french' ? 'Nouveau patient' : 'Sabon majiyyaci'}
              </button>
              <button 
                onClick={() => setCurrentView('appointments')}
                className="w-full bg-green-100 hover:bg-green-200 text-green-800 p-2 rounded text-left text-sm transition-colors"
              >
                + {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon aloka'}
              </button>
              <button 
                onClick={() => setCurrentView('prescriptions')}
                className="w-full bg-purple-100 hover:bg-purple-200 text-purple-800 p-2 rounded text-left text-sm transition-colors"
              >
                + {currentLanguage === 'french' ? 'Ordonnance' : 'Sabon magani'}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => {
                setShowPatientForm(true);
                handleInfo(currentLanguage === 'french' ? 'Ouverture du formulaire patient' : 'Buɗe fom na majiyyaci');
              }}
              className="bg-blue-100 text-blue-700 p-4 rounded-lg hover:bg-blue-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">👤</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
              </div>
            </button>
            
            <button
              onClick={() => {
                setShowAppointmentForm(true);
                handleInfo(currentLanguage === 'french' ? 'Ouverture du formulaire RDV' : 'Buɗe fom na aloka');
              }}
              className="bg-green-100 text-green-700 p-4 rounded-lg hover:bg-green-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">📅</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
              </div>
            </button>
            
            <button
              onClick={() => {
                setShowPrescriptionForm(true);
                handleInfo(currentLanguage === 'french' ? 'Ouverture du formulaire ordonnance' : 'Buɗe fom na magani');
              }}
              className="bg-purple-100 text-purple-700 p-4 rounded-lg hover:bg-purple-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">💊</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani'}
              </div>
            </button>
            
            <button
              onClick={() => {
                setCurrentView('reports');
                handleInfo(currentLanguage === 'french' ? 'Navigation vers les rapports' : 'Zuwa rahotanni');
              }}
              className="bg-yellow-100 text-yellow-700 p-4 rounded-lg hover:bg-yellow-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Rapports' : 'Rahotanni'}
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderPatients = () => {
    const filteredPatients = getFilteredPatients();
    const regions = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'];

    return (
      <div className="space-y-6">
        {showPatientForm && <PatientForm />}
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">
              {currentLanguage === 'french' ? 'Gestion des Patients' : 'Sarrafa Marasa Lafiya'}
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                className="p-2 text-gray-600 hover:text-gray-800 rounded"
                title={viewMode === 'list' ? 'Vue grille' : 'Vue liste'}
              >
                {viewMode === 'list' ? '⚏' : '☰'}
              </button>
            </div>
          </div>
          
          {/* Actions and Filters Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            <button 
              onClick={() => setShowPatientForm(true)}
              className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 text-center"
            >
              ➕ {currentLanguage === 'french' ? 'Nouveau patient' : 'Sabon majiyyaci'}
            </button>
            
            <div className="relative">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher...' : 'Nemo...'}
                className="w-full border rounded-lg px-4 py-3 pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>

            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="border rounded-lg px-3 py-3"
            >
              <option value="">
                {currentLanguage === 'french' ? 'Toutes les régions' : 'Duk larduna'}
              </option>
              {regions.map(region => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>

            <select
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value as any)}
              className="border rounded-lg px-3 py-3"
            >
              <option value="all">
                {currentLanguage === 'french' ? 'Tous les genres' : 'Duk jinsi'}
              </option>
              <option value="M">
                {currentLanguage === 'french' ? 'Hommes' : 'Maza'}
              </option>
              <option value="F">
                {currentLanguage === 'french' ? 'Femmes' : 'Mata'}
              </option>
            </select>
          </div>

          {/* Sort and Bulk Actions */}
          <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
            <div className="flex items-center space-x-4">
              <h4 className="font-bold">
                {currentLanguage === 'french' 
                  ? `Patients (${filteredPatients.length})` 
                  : `Marasa Lafiya (${filteredPatients.length})`
                }
              </h4>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border rounded px-3 py-1 text-sm"
              >
                <option value="name">
                  {currentLanguage === 'french' ? 'Trier par nom' : 'Jere ta suna'}
                </option>
                <option value="age">
                  {currentLanguage === 'french' ? 'Trier par âge' : 'Jere ta shekaru'}
                </option>
                <option value="date">
                  {currentLanguage === 'french' ? 'Trier par date' : 'Jere ta kwanan wata'}
                </option>
              </select>
            </div>

            {/* Bulk Actions */}
            <div className="flex items-center space-x-2">
              {selectedPatients.length > 0 && (
                <>
                  <span className="text-sm text-gray-600">
                    {selectedPatients.length} {currentLanguage === 'french' ? 'sélectionnés' : 'da aka zaɓa'}
                  </span>
                  <button
                    onClick={bulkDeletePatients}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                  >
                    🗑️ {currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                  </button>
                  <button
                    onClick={deselectAllPatients}
                    className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                  >
                    {currentLanguage === 'french' ? 'Désélectionner' : 'Soke zaɓi'}
                  </button>
                </>
              )}
              
              <button
                onClick={selectedPatients.length === filteredPatients.length ? deselectAllPatients : selectAllPatients}
                className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
              >
                {selectedPatients.length === filteredPatients.length 
                  ? (currentLanguage === 'french' ? 'Désélectionner tout' : 'Soke duka')
                  : (currentLanguage === 'french' ? 'Sélectionner tout' : 'Zaɓa duka')
                }
              </button>
              
              <button
                onClick={exportPatientsToCSV}
                className="bg-indigo-500 text-white px-3 py-1 rounded text-sm hover:bg-indigo-600"
              >
                📥 {currentLanguage === 'french' ? 'Exporter CSV' : 'Export CSV'}
              </button>
            </div>
          </div>

          {/* Patient List */}
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {filteredPatients.map((patient) => (
              <div key={patient.id} className={`${
                viewMode === 'list' 
                  ? 'flex justify-between items-center p-4 bg-gray-50 rounded-lg border'
                  : 'p-4 bg-gray-50 rounded-lg border'
              } ${selectedPatients.includes(patient.id) ? 'border-blue-500 bg-blue-50' : ''}`}>
                
                <div className={`${viewMode === 'list' ? 'flex items-center space-x-3 flex-1' : 'space-y-3'}`}>
                  {/* Selection Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedPatients.includes(patient.id)}
                    onChange={() => togglePatientSelection(patient.id)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  
                  <div className={viewMode === 'list' ? 'flex-1' : ''}>
                    <div className="flex items-center space-x-2 mb-2">
                      <p className="font-medium text-lg">{patient.name}</p>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        patient.gender === 'F' ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {patient.gender === 'F' 
                          ? (currentLanguage === 'french' ? 'Femme' : 'Mace')
                          : (currentLanguage === 'french' ? 'Homme' : 'Namiji')
                        }
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="flex items-center">
                        <span className="mr-2">📞</span>
                        {patient.phone}
                      </p>
                      <p className="flex items-center">
                        <span className="mr-2">🎂</span>
                        {patient.age} {currentLanguage === 'french' ? 'ans' : 'shekaru'}
                      </p>
                      <p className="flex items-center">
                        <span className="mr-2">📍</span>
                        {patient.region}, {patient.department}
                      </p>
                      <p className="text-xs text-gray-500">
                        {currentLanguage === 'french' ? 'Ajouté le' : 'An ƙara ranar'} {patient.createdAt.toLocaleDateString()}
                      </p>
                      {patient.medicalHistory.length > 0 && (
                        <div className="mt-2">
                          <p className="font-medium text-xs text-gray-700 mb-1">
                            🩺 {currentLanguage === 'french' ? 'Historique médical:' : 'Tarihin lafiya:'}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {patient.medicalHistory.map((condition, index) => (
                              <span key={index} className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                                {condition}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className={`flex ${viewMode === 'list' ? 'space-x-2' : 'justify-center space-x-2 mt-4'}`}>
                  <button
                    onClick={() => {
                      setEditingPatient(patient);
                      setShowPatientForm(true);
                    }}
                    className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 transition-colors"
                    title={currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('appointments');
                      // Auto-populate appointment form with this patient
                    }}
                    className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600 transition-colors"
                    title={currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon aloka'}
                  >
                    📅
                  </button>
                  <button
                    onClick={() => deletePatient(patient.id)}
                    className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition-colors"
                    title={currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {filteredPatients.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-lg font-medium mb-2">
                {searchTerm || filterRegion || filterGender !== 'all'
                  ? (currentLanguage === 'french' ? 'Aucun patient trouvé' : 'Ba a samu majiyyaci ba')
                  : (currentLanguage === 'french' ? 'Aucun patient enregistré' : 'Babu majiyyaci da aka yi rajista')
                }
              </h3>
              <p className="text-sm">
                {searchTerm || filterRegion || filterGender !== 'all'
                  ? (currentLanguage === 'french' ? 'Essayez de modifier vos filtres' : 'Gwada canza tacewa')
                  : (currentLanguage === 'french' ? 'Commencez par ajouter votre premier patient' : 'Fara da ƙara majiyyaci na farko')
                }
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAppointments = () => {
    const todayAppointments = appointments.filter(apt => apt.date === new Date().toISOString().split('T')[0]);
    const upcomingAppointments = appointments.filter(apt => apt.date > new Date().toISOString().split('T')[0]);

    return (
      <div className="space-y-6">
        {showAppointmentForm && <AppointmentForm />}
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">
            {currentLanguage === 'french' ? 'Gestion des Rendez-vous' : 'Sarrafa Aloku'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button 
              onClick={() => setShowAppointmentForm(true)}
              className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700"
            >
              📅 {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
            </button>
            <button 
              onClick={() => {
                const waitingPatients = appointments.filter(apt => apt.status === 'scheduled' && apt.date === new Date().toISOString().split('T')[0]);
                if (waitingPatients.length > 0) {
                  handleInfo(currentLanguage === 'french' 
                    ? `Liste d'attente: ${waitingPatients.length} patient(s) en attente aujourd'hui` 
                    : `Jerin jira: Majinyata ${waitingPatients.length} na jiran yau`);
                } else {
                  handleInfo(currentLanguage === 'french' 
                    ? 'Aucun patient en attente aujourd\'hui' 
                    : 'Babu majiyyaci da ke jira yau');
                }
              }}
              className="bg-yellow-600 text-white p-3 rounded-lg hover:bg-yellow-700"
            >
              📋 {currentLanguage === 'french' ? 'Liste d\'attente' : 'Jerin Jira'}
            </button>
            <button 
              onClick={() => handleNavigation('calendar')}
              className="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700"
            >
              📆 {currentLanguage === 'french' ? 'Calendrier' : 'Kalanda'}
            </button>
          </div>

          {/* Today's appointments */}
          <div className="mb-6">
            <h4 className="font-bold mb-3">
              {currentLanguage === 'french' 
                ? `Rendez-vous d'aujourd'hui (${todayAppointments.length})`
                : `Alokun yau (${todayAppointments.length})`
              }
            </h4>
            <div className="space-y-3">
              {todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <div className="flex-1">
                    <p className="font-medium text-lg">{appointment.patientName}</p>
                    <p className="text-sm text-gray-600">{appointment.service}</p>
                    {appointment.notes && (
                      <p className="text-xs text-gray-500 mt-1">📝 {appointment.notes}</p>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-blue-700">{appointment.time}</p>
                    <p className={`text-xs px-2 py-1 rounded ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' : 
                      appointment.status === 'completed' ? 'bg-gray-100 text-gray-800' : 
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {appointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                       appointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                       appointment.status === 'cancelled' ? (currentLanguage === 'french' ? 'Annulé' : 'An soke') :
                       (currentLanguage === 'french' ? 'Programmé' : 'An shirya')
                      }
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingAppointment(appointment);
                        setShowAppointmentForm(true);
                      }}
                      className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600"
                      title={currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteAppointment(appointment.id)}
                      className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                      title={currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              
              {todayAppointments.length === 0 && (
                <div className="text-center py-6 text-gray-500">
                  {currentLanguage === 'french' ? 'Aucun rendez-vous aujourd\'hui' : 'Babu aloka a yau'}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming appointments */}
          <div>
            <h4 className="font-bold mb-3">
              {currentLanguage === 'french' 
                ? `Rendez-vous à venir (${upcomingAppointments.length})`
                : `Aloku masu zuwa (${upcomingAppointments.length})`
              }
            </h4>
            <div className="space-y-3">
              {upcomingAppointments.slice(0, 5).map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium">{appointment.patientName}</p>
                    <p className="text-sm text-gray-600">{appointment.service}</p>
                    <p className="text-xs text-gray-500">{appointment.date}</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{appointment.time}</p>
                    <p className={`text-xs px-2 py-1 rounded ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {appointment.status === 'confirmed' 
                        ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar')
                        : (currentLanguage === 'french' ? 'Programmé' : 'An shirya')
                      }
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingAppointment(appointment);
                        setShowAppointmentForm(true);
                      }}
                      className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600"
                      title={currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteAppointment(appointment.id)}
                      className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                      title={currentLanguage === 'french' ? 'Supprimer' : 'Share'}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              
              {upcomingAppointments.length === 0 && (
                <div className="text-center py-6 text-gray-500">
                  {currentLanguage === 'french' ? 'Aucun rendez-vous planifié' : 'Babu aloka da aka shirya'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdmin = () => {
    // System Overview with Real Data
    const adminOverview = () => (
      <div className="space-y-6">
        {/* System Health Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">
              {currentLanguage === 'french' ? 'État du Système' : 'Matsayin Tsarin'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2">👥 {currentLanguage === 'french' ? 'Patients' : 'Marasa Lafiya'}</h4>
                <p className="text-2xl font-bold text-blue-700">{patients.length}</p>
                <p className="text-sm text-blue-600">{currentLanguage === 'french' ? 'Total enregistrés' : 'Jimillar da aka yi rajista'}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-bold text-green-900 mb-2">📅 {currentLanguage === 'french' ? 'Rendez-vous' : 'Aloku'}</h4>
                <p className="text-2xl font-bold text-green-700">{appointments.length}</p>
                <p className="text-sm text-green-600">{currentLanguage === 'french' ? 'Total programmés' : 'Jimillar da aka shirya'}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2">💊 {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}</h4>
                <p className="text-2xl font-bold text-purple-700">{prescriptions.length}</p>
                <p className="text-sm text-purple-600">{currentLanguage === 'french' ? 'Total créées' : 'Jimillar da aka yi'}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-bold text-yellow-900 mb-2">🌍 {currentLanguage === 'french' ? 'Régions' : 'Larduna'}</h4>
                <p className="text-2xl font-bold text-yellow-700">8</p>
                <p className="text-sm text-yellow-600">{currentLanguage === 'french' ? 'Niger couvert' : 'Niger da aka rufe'}</p>
              </div>
            </div>

            {/* System Status Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <div>
                  <p className="font-medium text-green-900">
                    {currentLanguage === 'french' ? 'Base de données' : 'Database'}
                  </p>
                  <p className="text-sm text-green-600">
                    {currentLanguage === 'french' ? 'Opérationnelle' : 'Yana aiki'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <div>
                  <p className="font-medium text-green-900">
                    {currentLanguage === 'french' ? 'Réseau USSD' : 'Hanyar USSD'}
                  </p>
                  <p className="text-sm text-green-600">
                    {currentLanguage === 'french' ? 'Connecté' : 'An hada'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <div>
                  <p className="font-medium text-green-900">
                    {currentLanguage === 'french' ? 'Sauvegarde' : 'Ajiye bayani'}
                  </p>
                  <p className="text-sm text-green-600">
                    {systemSettings.autoBackup 
                      ? (currentLanguage === 'french' ? 'Active' : 'Yana aiki')
                      : (currentLanguage === 'french' ? 'Inactive' : 'Ba ya aiki')
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick System Actions */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              {currentLanguage === 'french' ? 'Actions Système' : 'Ayyukan Tsarin'}
            </h4>
            <div className="space-y-3">
              <button 
                onClick={() => {
                  setSystemSettings(prev => ({ ...prev, autoBackup: !prev.autoBackup }));
                  handleSuccess(currentLanguage === 'french' ? 'Sauvegarde automatique basculée!' : 'An canza ajiye bayani kai tsaye!');
                }}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  systemSettings.autoBackup 
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-red-100 text-red-800 hover:bg-red-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    💾 {currentLanguage === 'french' ? 'Sauvegarde Auto' : 'Ajiye Bayani Kai Tsaye'}
                  </span>
                  <span className="text-sm">
                    {systemSettings.autoBackup ? '✅' : '❌'}
                  </span>
                </div>
              </button>

              <button 
                onClick={() => {
                  if (window.confirm(currentLanguage === 'french' ? 'Exporter toutes les données?' : 'Export duk bayani?')) {
                    handleInfo(currentLanguage === 'french' ? 'Export commencé...' : 'Ana fara export...');
                  }
                }}
                className="w-full p-3 bg-blue-100 text-blue-800 rounded-lg text-left hover:bg-blue-200 transition-colors"
              >
                <span className="font-medium">
                  📥 {currentLanguage === 'french' ? 'Export Données' : 'Export Bayani'}
                </span>
              </button>

              <button 
                onClick={() => {
                  setSystemSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }));
                  handleSuccess(currentLanguage === 'french' ? 'Mode maintenance basculé!' : 'An canza yanayin gyare-gyare!');
                }}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  systemSettings.maintenanceMode 
                    ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    🔧 {currentLanguage === 'french' ? 'Mode Maintenance' : 'Yanayin Gyare-gyare'}
                  </span>
                  <span className="text-sm">
                    {systemSettings.maintenanceMode ? '🟡' : '🟢'}
                  </span>
                </div>
              </button>

              <button 
                onClick={() => setAdminTab('audit')}
                className="w-full p-3 bg-red-100 text-red-800 rounded-lg text-left hover:bg-red-200 transition-colors"
              >
                <span className="font-medium">
                  📋 {currentLanguage === 'french' ? 'Logs Audit' : 'Tarihin Ayyuka'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-lg font-bold mb-4">
            {currentLanguage === 'french' ? 'Activité Récente' : 'Ayyukan Kwanan Nan'}
          </h4>
          <div className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-sm">{log.details}</p>
                    <p className="text-xs text-gray-500">
                      {log.user} • {log.timestamp.toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {log.action}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

    return (
      <div className="space-y-6">
        {/* Admin Navigation Tabs */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            ⚙️ {currentLanguage === 'french' ? 'Administration SahaCare' : 'Gudanarwar SahaCare'}
          </h2>
          <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4">
            {[
              { id: 'overview', label: currentLanguage === 'french' ? 'Vue d\'ensemble' : 'Bayani', icon: '📊' },
              { id: 'users', label: currentLanguage === 'french' ? 'Utilisateurs' : 'Masu Amfani', icon: '👥' },
              { id: 'clinics', label: currentLanguage === 'french' ? 'Cliniques' : 'Cibiyoyi', icon: '🏥' },
              { id: 'pharmacies', label: currentLanguage === 'french' ? 'Pharmacies' : 'Magunguna', icon: '💊' },
              { id: 'settings', label: currentLanguage === 'french' ? 'Paramètres' : 'Saitunan', icon: '⚙️' },
              { id: 'audit', label: currentLanguage === 'french' ? 'Audit' : 'Tarihi', icon: '📋' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 font-medium text-sm rounded-lg transition-colors ${
                  adminTab === tab.id
                    ? 'text-blue-600 bg-blue-50 border border-blue-200'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Admin Content */}
        <div>
          {adminTab === 'overview' && adminOverview()}
          {adminTab === 'users' && (
            <UserManagementAdmin
              currentLanguage={currentLanguage}
              userRole="admin"
              currentUserId="current-user-id"
              onUserUpdate={(user) => console.log('User updated:', user)}
            />
          )}
          {adminTab === 'clinics' && (
            <ClinicManagementAdmin
              currentLanguage={currentLanguage}
              userRole="admin"
              onClinicUpdate={(clinic) => console.log('Clinic updated:', clinic)}
            />
          )}
          {adminTab === 'pharmacies' && (
            <PharmacyManagementAdmin
              currentLanguage={currentLanguage}
              userRole="admin"
              onPharmacyUpdate={(pharmacy) => console.log('Pharmacy updated:', pharmacy)}
            />
          )}
          
          {/* System Settings Tab */}
          {adminTab === 'settings' && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-6">
                ⚙️ {currentLanguage === 'french' ? 'Paramètres Système' : 'Saitunan Tsarin'}
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* General Settings */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold border-b pb-2">
                    {currentLanguage === 'french' ? 'Configuration Générale' : 'Saitunan Gabaɗaya'}
                  </h4>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {currentLanguage === 'french' ? 'Nom de la clinique' : 'Sunan cibiya'}
                    </label>
                    <input
                      type="text"
                      value={systemSettings.clinicName}
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, clinicName: e.target.value }))}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {currentLanguage === 'french' ? 'Contact d\'urgence' : 'Waya ta gaggawa'}
                    </label>
                    <input
                      type="tel"
                      value={systemSettings.emergencyContact}
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, emergencyContact: e.target.value }))}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {currentLanguage === 'french' ? 'Heure d\'ouverture' : 'Lokacin budewa'}
                      </label>
                      <input
                        type="time"
                        value={systemSettings.workingHours.start}
                        onChange={(e) => setSystemSettings(prev => ({
                          ...prev,
                          workingHours: { ...prev.workingHours, start: e.target.value }
                        }))}
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {currentLanguage === 'french' ? 'Heure de fermeture' : 'Lokacin rufewa'}
                      </label>
                      <input
                        type="time"
                        value={systemSettings.workingHours.end}
                        onChange={(e) => setSystemSettings(prev => ({
                          ...prev,
                          workingHours: { ...prev.workingHours, end: e.target.value }
                        }))}
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>

                {/* System Configuration */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold border-b pb-2">
                    {currentLanguage === 'french' ? 'Configuration Système' : 'Saitunan Tsarin'}
                  </h4>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {currentLanguage === 'french' ? 'RDV max par jour' : 'Matsakaicin aloku kowace rana'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={systemSettings.maxAppointmentsPerDay}
                      onChange={(e) => setSystemSettings(prev => ({ 
                        ...prev, 
                        maxAppointmentsPerDay: parseInt(e.target.value) || 50 
                      }))}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {currentLanguage === 'french' ? 'Durée RDV (minutes)' : 'Tsawon aloka (mintuna)'}
                    </label>
                    <select
                      value={systemSettings.appointmentDuration}
                      onChange={(e) => setSystemSettings(prev => ({ 
                        ...prev, 
                        appointmentDuration: parseInt(e.target.value) 
                      }))}
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="15">15 {currentLanguage === 'french' ? 'minutes' : 'mintuna'}</option>
                      <option value="30">30 {currentLanguage === 'french' ? 'minutes' : 'mintuna'}</option>
                      <option value="45">45 {currentLanguage === 'french' ? 'minutes' : 'mintuna'}</option>
                      <option value="60">60 {currentLanguage === 'french' ? 'minutes' : 'mintuna'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {currentLanguage === 'french' ? 'Rétention données (jours)' : 'Tsawon ajiye bayani (kwanaki)'}
                    </label>
                    <input
                      type="number"
                      min="365"
                      value={systemSettings.dataRetentionDays}
                      onChange={(e) => setSystemSettings(prev => ({ 
                        ...prev, 
                        dataRetentionDays: parseInt(e.target.value) || 2555 
                      }))}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {currentLanguage === 'french' ? '7 ans = 2555 jours (exigence légale)' : 'Shekara 7 = kwanaki 2555 (buƙatar doka)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t">
                <button
                  onClick={() => {
                    handleSuccess(currentLanguage === 'french' ? 'Paramètres sauvegardés!' : 'An adana saitunan!');
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  💾 {currentLanguage === 'french' ? 'Sauvegarder les paramètres' : 'Adana saitunan'}
                </button>
              </div>
            </div>
          )}

          {/* Audit Logs Tab */}
          {adminTab === 'audit' && (
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">
                  📋 {currentLanguage === 'french' ? 'Journaux d\'Audit' : 'Tarihin Ayyuka'}
                </h3>
                <button
                  onClick={() => {
                    const csvContent = auditLogs.map(log => 
                      [log.timestamp.toISOString(), log.action, log.user, log.details, log.ip].join(',')
                    ).join('\n');
                    const blob = new Blob([csvContent], { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
                    link.click();
                    window.URL.revokeObjectURL(url);
                  }}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 text-sm"
                >
                  📥 {currentLanguage === 'french' ? 'Exporter' : 'Export'}
                </button>
              </div>

              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`w-3 h-3 rounded-full ${
                          log.action.includes('CREATE') ? 'bg-green-500' :
                          log.action.includes('UPDATE') ? 'bg-blue-500' :
                          log.action.includes('DELETE') ? 'bg-red-500' : 'bg-gray-500'
                        }`}></span>
                        <p className="font-medium">{log.details}</p>
                      </div>
                      <div className="text-sm text-gray-600 grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span>👤 {log.user}</span>
                        <span>🕒 {log.timestamp.toLocaleString()}</span>
                        <span>🌐 {log.ip}</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <span className={`px-3 py-1 rounded text-xs font-medium ${
                        log.action.includes('CREATE') ? 'bg-green-100 text-green-800' :
                        log.action.includes('UPDATE') ? 'bg-blue-100 text-blue-800' :
                        log.action.includes('DELETE') ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {log.action}
                      </span>
                    </div>
                  </div>
                ))}
                
                {auditLogs.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-4">📋</div>
                    <p>{currentLanguage === 'french' ? 'Aucun journal d\'audit' : 'Babu tarihin ayyuka'}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-600">
                  {currentLanguage === 'french' 
                    ? `Total: ${auditLogs.length} entrées. Les journaux sont conservés pendant ${systemSettings.dataRetentionDays} jours.`
                    : `Jimillar: ${auditLogs.length} ayyuka. Ana adana tarihin har kwanaki ${systemSettings.dataRetentionDays}.`
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderPrescriptions = () => {
    // Enhanced prescriptions data with comprehensive tracking
    const enhancedPrescriptions = [
      {
        id: 'presc1',
        patientName: 'Aminatou Abdou',
        patientId: 'PAT001',
        doctorName: 'Dr. Ibrahim Mahamane',
        diagnosis: 'Hypertension artérielle avec diabète type 2',
        createdAt: new Date('2024-02-15'),
        status: 'active',
        validUntil: new Date('2024-05-15'),
        pharmacyId: 'PHARM001',
        pharmacyName: 'Pharmacie Centrale Niamey',
        medications: [
          { id: 'med1', name: 'Losartan 50mg', dosage: '1 comprimé', frequency: '1 fois/jour', duration: '3 mois', prescribed: 90, dispensed: 30, remaining: 60, nextRefill: new Date('2024-03-15'), inStock: true, stockLevel: 25 },
          { id: 'med4', name: 'Metformine 850mg', dosage: '1 comprimé', frequency: '2 fois/jour', duration: '3 mois', prescribed: 180, dispensed: 60, remaining: 120, nextRefill: new Date('2024-03-15'), inStock: true, stockLevel: 120 }
        ],
        priority: 'high',
        notes: 'Contrôle tension artérielle toutes les 2 semaines',
        lastDispensed: new Date('2024-02-15'),
        totalCost: 8500,
        insuranceCovered: 6000,
        patientOwes: 2500
      },
      {
        id: 'presc2',
        patientName: 'Ibrahim Mahaman', 
        patientId: 'PAT002',
        doctorName: 'Dr. Fatima Ousmane',
        diagnosis: 'Infection respiratoire aiguë',
        createdAt: new Date('2024-02-18'),
        status: 'completed',
        validUntil: new Date('2024-03-04'),
        pharmacyId: 'PHARM002',
        pharmacyName: 'Pharmacie du Plateau',
        medications: [
          { id: 'med2', name: 'Amoxicilline 1g', dosage: '1 gélule', frequency: '3 fois/jour', duration: '10 jours', prescribed: 30, dispensed: 30, remaining: 0, nextRefill: null, inStock: false, stockLevel: 45 },
          { id: 'med1', name: 'Paracétamol 500mg', dosage: '1 comprimé', frequency: 'Si besoin', duration: '10 jours', prescribed: 20, dispensed: 20, remaining: 0, nextRefill: null, inStock: true, stockLevel: 450 }
        ],
        priority: 'medium',
        notes: 'Traitement terminé avec succès',
        lastDispensed: new Date('2024-02-18'),
        totalCost: 4500,
        insuranceCovered: 3000,
        patientOwes: 0
      },
      {
        id: 'presc3',
        patientName: 'Zeinabou Issoufou',
        patientId: 'PAT003',
        doctorName: 'Dr. Amadou Garba',
        diagnosis: 'Douleurs arthrosiques chroniques',
        createdAt: new Date('2024-02-20'),
        status: 'pending',
        validUntil: new Date('2024-08-20'),
        pharmacyId: null,
        pharmacyName: 'Non assignée',
        medications: [
          { id: 'med3', name: 'Ibuprofène 400mg', dosage: '1 comprimé', frequency: '2 fois/jour', duration: '6 mois', prescribed: 360, dispensed: 0, remaining: 360, nextRefill: new Date('2024-02-21'), inStock: false, stockLevel: 0 },
          { id: 'med6', name: 'Oméprazole 20mg', dosage: '1 gélule', frequency: '1 fois/jour', duration: '6 mois', prescribed: 180, dispensed: 0, remaining: 180, nextRefill: new Date('2024-02-21'), inStock: true, stockLevel: 80 }
        ],
        priority: 'medium',
        notes: 'Patient en attente de disponibilité Ibuprofène',
        lastDispensed: null,
        totalCost: 12000,
        insuranceCovered: 8000,
        patientOwes: 4000
      }
    ];

    // Filter functionality - using existing state variables and creating new ones for prescription-specific filters
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'completed'>('all');
    const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
    const [pharmacyFilter, setPharmacyFilter] = useState('all');
    const [prescriptionSortBy, setPrescriptionSortBy] = useState<'date' | 'patient' | 'priority'>('date');

    const filteredPrescriptions = enhancedPrescriptions
      .filter(prescription => {
        const matchesSearch = prescription.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             prescription.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             prescription.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             prescription.medications.some(med => med.name.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter === 'all' || prescription.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || prescription.priority === priorityFilter;
        const matchesPharmacy = pharmacyFilter === 'all' || prescription.pharmacyId === pharmacyFilter;
        return matchesSearch && matchesStatus && matchesPriority && matchesPharmacy;
      })
      .sort((a, b) => {
        switch (prescriptionSortBy) {
          case 'patient':
            return a.patientName.localeCompare(b.patientName);
          case 'priority':
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder];
          case 'date':
          default:
            return b.createdAt.getTime() - a.createdAt.getTime();
        }
      });

    // Statistics calculations
    const totalPrescriptions = enhancedPrescriptions.length;
    const activePrescriptions = enhancedPrescriptions.filter(p => p.status === 'active').length;
    const pendingPrescriptions = enhancedPrescriptions.filter(p => p.status === 'pending').length;
    const completedPrescriptions = enhancedPrescriptions.filter(p => p.status === 'completed').length;
    const totalValue = enhancedPrescriptions.reduce((sum, p) => sum + p.totalCost, 0);
    const totalOwed = enhancedPrescriptions.reduce((sum, p) => sum + p.patientOwes, 0);

    // Medications requiring refill in next 7 days
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const upcomingRefills = enhancedPrescriptions.flatMap(p => 
      p.medications.filter(m => m.nextRefill && m.nextRefill <= nextWeek)
        .map(m => ({ ...m, patientName: p.patientName, prescriptionId: p.id }))
    );

    // Out of stock medications in active prescriptions
    const outOfStockMeds = enhancedPrescriptions.flatMap(p => 
      p.status === 'active' ? p.medications.filter(m => !m.inStock) : []
    );

    const handleAssignPharmacy = (prescriptionId: string, pharmacyId: string) => {
      handleSuccess(currentLanguage === 'french' 
        ? `Ordonnance assignée à la pharmacie`
        : `An ba da takarda magani ga pharmacy`);
    };

    const handleDispenseMedication = (prescriptionId: string, medicationId: string, quantity: number) => {
      handleSuccess(currentLanguage === 'french' 
        ? `${quantity} unités dispensées avec succès`
        : `An ba da kashi ${quantity} da nasara`);
    };

    const exportPrescriptionData = () => {
      const csvContent = enhancedPrescriptions.map(p => 
        [p.patientName, p.doctorName, p.diagnosis, p.status, p.createdAt.toISOString(), p.totalCost, p.patientOwes].join(',')
      ).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `prescriptions-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-6">
        {/* Prescription Management Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">
                📋 {currentLanguage === 'french' ? 'Gestion des Ordonnances' : 'Sarrafa Takardun Magani'}
              </h2>
              <p className="text-purple-100 mt-2">
                {currentLanguage === 'french' 
                  ? 'Suivi complet des prescriptions et intégration pharmacie'
                  : 'Cikakken biyan takardun magani da hada pharmacy'
                }
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={exportPrescriptionData}
                className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
              >
                📥 {currentLanguage === 'french' ? 'Exporter' : 'Export'}
              </button>
              <button
                onClick={() => setShowPrescriptionForm(true)}
                className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
              >
                + {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Takarda'}
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'Total Ordonnances' : 'Jimillar Takardu'}
                </p>
                <p className="text-3xl font-bold text-blue-600">{totalPrescriptions}</p>
                <p className="text-sm text-gray-500">
                  {currentLanguage === 'french' ? `Valeur: ${totalValue.toLocaleString()} F` : `Kima: ${totalValue.toLocaleString()} F`}
                </p>
              </div>
              <div className="text-4xl text-blue-500">📋</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'Actives' : 'Masu Aiki'}
                </p>
                <p className="text-3xl font-bold text-green-600">{activePrescriptions}</p>
                <p className="text-sm text-gray-500">
                  {Math.round((activePrescriptions / totalPrescriptions) * 100)}% {currentLanguage === 'french' ? 'du total' : 'na duka'}
                </p>
              </div>
              <div className="text-4xl text-green-500">✅</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'En Attente' : 'Jiran Aiki'}
                </p>
                <p className="text-3xl font-bold text-yellow-600">{pendingPrescriptions}</p>
                <p className="text-sm text-gray-500">
                  {currentLanguage === 'french' ? 'Nécessite action' : 'Ana bukatar aiki'}
                </p>
              </div>
              <div className="text-4xl text-yellow-500">⏳</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'À Payer' : 'Don biya'}
                </p>
                <p className="text-3xl font-bold text-red-600">{totalOwed.toLocaleString()}</p>
                <p className="text-sm text-gray-500">F CFA</p>
              </div>
              <div className="text-4xl text-red-500">💰</div>
            </div>
          </div>
        </div>

        {/* Alerts and Notifications */}
        {(upcomingRefills.length > 0 || outOfStockMeds.length > 0) && (
          <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
            <div className="flex items-start">
              <div className="text-orange-400 text-xl mr-3">🔔</div>
              <div className="flex-1">
                <h4 className="text-orange-800 font-medium mb-2">
                  {currentLanguage === 'french' ? 'Notifications Importantes' : 'Muhimman Sanarwa'}
                </h4>
                <ul className="text-orange-700 text-sm space-y-1">
                  {upcomingRefills.length > 0 && (
                    <li>• {upcomingRefills.length} {currentLanguage === 'french' ? 'médicaments à renouveler cette semaine' : 'magunguna don sabunta wannan makon'}</li>
                  )}
                  {outOfStockMeds.length > 0 && (
                    <li>• {outOfStockMeds.length} {currentLanguage === 'french' ? 'médicaments prescrits en rupture de stock' : 'magunguna da aka rubuta ba su da komai'}</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter Controls */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-4">
            <div className="lg:col-span-2">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher ordonnances...' : 'Nemo takardun magani...'}
                className="w-full border rounded-lg px-4 py-2"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">{currentLanguage === 'french' ? 'Tous statuts' : 'Duk matsayi'}</option>
              <option value="active">{currentLanguage === 'french' ? 'Actives' : 'Masu aiki'}</option>
              <option value="pending">{currentLanguage === 'french' ? 'En attente' : 'Jiran aiki'}</option>
              <option value="completed">{currentLanguage === 'french' ? 'Terminées' : 'An gama'}</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">{currentLanguage === 'french' ? 'Toutes priorités' : 'Duk fifiko'}</option>
              <option value="high">{currentLanguage === 'french' ? 'Haute' : 'Babba'}</option>
              <option value="medium">{currentLanguage === 'french' ? 'Moyenne' : 'Matsakaici'}</option>
              <option value="low">{currentLanguage === 'french' ? 'Faible' : 'Kadan'}</option>
            </select>
            <select
              value={pharmacyFilter}
              onChange={(e) => setPharmacyFilter(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">{currentLanguage === 'french' ? 'Toutes pharmacies' : 'Duk pharmacy'}</option>
              <option value="PHARM001">Pharmacie Centrale</option>
              <option value="PHARM002">Pharmacie du Plateau</option>
              <option value={null as any}>{currentLanguage === 'french' ? 'Non assignées' : 'Ba a ba ba'}</option>
            </select>
            <select
              value={prescriptionSortBy}
              onChange={(e) => setPrescriptionSortBy(e.target.value as any)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="date">{currentLanguage === 'french' ? 'Par date' : 'Ta ranaku'}</option>
              <option value="patient">{currentLanguage === 'french' ? 'Par patient' : 'Ta majiyyaci'}</option>
              <option value="priority">{currentLanguage === 'french' ? 'Par priorité' : 'Ta fifiko'}</option>
            </select>
          </div>
        </div>

        {/* Prescription Cards */}
        <div className="space-y-4">
          {filteredPrescriptions.map((prescription) => (
            <div key={prescription.id} className="bg-white rounded-lg shadow-lg border-l-4 border-purple-500">
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{prescription.patientName}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        prescription.status === 'active' ? 'bg-green-100 text-green-800' :
                        prescription.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {prescription.status === 'active' ? (currentLanguage === 'french' ? 'Active' : 'Mai aiki') :
                         prescription.status === 'pending' ? (currentLanguage === 'french' ? 'En attente' : 'Jiran aiki') :
                         (currentLanguage === 'french' ? 'Terminée' : 'An gama')
                        }
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        prescription.priority === 'high' ? 'bg-red-100 text-red-800' :
                        prescription.priority === 'medium' ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {prescription.priority === 'high' ? (currentLanguage === 'french' ? 'Urgente' : 'Gaggawa') :
                         prescription.priority === 'medium' ? (currentLanguage === 'french' ? 'Normale' : 'Na yau da kullun') :
                         (currentLanguage === 'french' ? 'Faible' : 'Kadan')
                        }
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <p><strong>👨‍⚕️ {currentLanguage === 'french' ? 'Médecin:' : 'Likita:'}</strong> {prescription.doctorName}</p>
                        <p><strong>🩺 {currentLanguage === 'french' ? 'Diagnostic:' : 'Ganewar cuta:'}</strong> {prescription.diagnosis}</p>
                        <p><strong>📅 {currentLanguage === 'french' ? 'Créée le:' : 'Ranar kirkirawa:'}</strong> {prescription.createdAt.toLocaleDateString('fr-FR')}</p>
                      </div>
                      <div>
                        <p><strong>🏥 {currentLanguage === 'french' ? 'Pharmacie:' : 'Pharmacy:'}</strong> {prescription.pharmacyName}</p>
                        <p><strong>💰 {currentLanguage === 'french' ? 'Coût total:' : 'Jimillar kudi:'}</strong> {prescription.totalCost.toLocaleString()} F</p>
                        <p><strong>🔔 {currentLanguage === 'french' ? 'Reste à payer:' : 'Raging biya:'}</strong> <span className={prescription.patientOwes > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>{prescription.patientOwes.toLocaleString()} F</span></p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setEditingPrescription(prescription);
                        setShowPrescriptionForm(true);
                      }}
                      className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 transition-colors"
                      title={currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleInfo(currentLanguage === 'french' ? `Ordonnance imprimée pour ${prescription.patientName}` : `An buga takarda magani don ${prescription.patientName}`)}
                      className="bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600 transition-colors"
                      title={currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
                    >
                      🖨️
                    </button>
                  </div>
                </div>

                {/* Medications */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3 text-gray-800">
                    💊 {currentLanguage === 'french' ? 'Médicaments Prescrits' : 'Magunguna Da Aka Rubuta'}
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {prescription.medications.map((medication) => (
                      <div key={medication.id} className={`border rounded-lg p-4 ${!medication.inStock ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">{medication.name}</h5>
                            <div className="text-sm text-gray-600 mt-1 space-y-1">
                              <p><strong>{currentLanguage === 'french' ? 'Dosage:' : 'Adadi:'}</strong> {medication.dosage}</p>
                              <p><strong>{currentLanguage === 'french' ? 'Fréquence:' : 'Sau da sau:'}</strong> {medication.frequency}</p>
                              <p><strong>{currentLanguage === 'french' ? 'Durée:' : 'Tsawon lokaci:'}</strong> {medication.duration}</p>
                            </div>
                          </div>
                          <div className={`text-sm px-2 py-1 rounded ${medication.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {medication.inStock 
                              ? (currentLanguage === 'french' ? `Stock: ${medication.stockLevel}` : `Stock: ${medication.stockLevel}`)
                              : (currentLanguage === 'french' ? 'Rupture' : 'Babu')
                            }
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div>
                            <p className="text-gray-500">{currentLanguage === 'french' ? 'Prescrit' : 'Rubuta'}</p>
                            <p className="font-medium">{medication.prescribed}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">{currentLanguage === 'french' ? 'Délivré' : 'An ba'}</p>
                            <p className="font-medium text-green-600">{medication.dispensed}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">{currentLanguage === 'french' ? 'Restant' : 'Rago'}</p>
                            <p className="font-medium text-blue-600">{medication.remaining}</p>
                          </div>
                        </div>

                        {medication.nextRefill && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">
                                🔄 {currentLanguage === 'french' ? 'Prochain renouvellement:' : 'Sabunta na gaba:'} {medication.nextRefill.toLocaleDateString('fr-FR')}
                              </span>
                              {medication.inStock && (
                                <button
                                  onClick={() => handleDispenseMedication(prescription.id, medication.id, Math.min(30, medication.remaining))}
                                  className="bg-purple-500 text-white px-3 py-1 rounded text-xs hover:bg-purple-600"
                                >
                                  {currentLanguage === 'french' ? 'Délivrer' : 'Ba da'}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes and Actions */}
                {prescription.notes && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>📝 {currentLanguage === 'french' ? 'Notes:' : 'Bayanai:'}</strong> {prescription.notes}
                    </p>
                  </div>
                )}

                {prescription.status === 'pending' && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex space-x-3">
                      <select
                        onChange={(e) => e.target.value && handleAssignPharmacy(prescription.id, e.target.value)}
                        className="flex-1 border rounded-lg px-3 py-2"
                        defaultValue=""
                      >
                        <option value="">{currentLanguage === 'french' ? 'Assigner à une pharmacie' : 'Ba wa pharmacy'}</option>
                        <option value="PHARM001">Pharmacie Centrale Niamey</option>
                        <option value="PHARM002">Pharmacie du Plateau</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {filteredPrescriptions.length === 0 && (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-xl text-gray-600">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || pharmacyFilter !== 'all'
                  ? (currentLanguage === 'french' ? 'Aucune ordonnance trouvée avec ces filtres' : 'Ba a samu takarda magani da wannan rarraba ba')
                  : (currentLanguage === 'french' ? 'Aucune ordonnance enregistrée' : 'Babu takardar magani da aka yi rajista')
                }
              </p>
            </div>
          )}
        </div>

        {showPrescriptionForm && <PrescriptionForm />}
      </div>
    );
  };

  const renderPharmacy = () => {
    // Enhanced pharmacy inventory data
    const medications = [
      { id: 'med1', name: 'Paracétamol 500mg', stock: 450, threshold: 100, cost: 150, price: 200, supplier: 'PharmaCorp Niger', lastRestock: '2024-02-15', expiryDate: '2025-12-01', category: 'Antalgique', status: 'good' },
      { id: 'med2', name: 'Amoxicilline 1g', stock: 45, threshold: 50, cost: 300, price: 450, supplier: 'MediSupply Niamey', lastRestock: '2024-01-20', expiryDate: '2024-11-15', category: 'Antibiotique', status: 'low' },
      { id: 'med3', name: 'Ibuprofène 400mg', stock: 0, threshold: 30, cost: 180, price: 250, supplier: 'PharmaCorp Niger', lastRestock: '2024-01-10', expiryDate: '2025-08-20', category: 'Anti-inflammatoire', status: 'out' },
      { id: 'med4', name: 'Metformine 850mg', stock: 120, threshold: 60, cost: 250, price: 350, supplier: 'HealthDist Africa', lastRestock: '2024-02-01', expiryDate: '2025-06-30', category: 'Antidiabétique', status: 'good' },
      { id: 'med5', name: 'Losartan 50mg', stock: 25, threshold: 40, cost: 400, price: 600, supplier: 'MediSupply Niamey', lastRestock: '2024-01-15', expiryDate: '2024-12-15', category: 'Antihypertenseur', status: 'low' },
      { id: 'med6', name: 'Oméprazole 20mg', stock: 80, threshold: 50, cost: 200, price: 300, supplier: 'PharmaCorp Niger', lastRestock: '2024-02-10', expiryDate: '2025-09-01', category: 'Antiulcéreux', status: 'good' }
    ];

    // Calculate pharmacy statistics
    const totalMedications = medications.length;
    const totalStock = medications.reduce((sum, med) => sum + med.stock, 0);
    const lowStockMeds = medications.filter(med => med.status === 'low');
    const outOfStockMeds = medications.filter(med => med.status === 'out');
    const goodStockMeds = medications.filter(med => med.status === 'good');
    const totalValue = medications.reduce((sum, med) => sum + (med.stock * med.cost), 0);
    
    // Supplier analysis
    const supplierStats = medications.reduce((acc, med) => {
      if (!acc[med.supplier]) acc[med.supplier] = { count: 0, value: 0 };
      acc[med.supplier].count++;
      acc[med.supplier].value += med.stock * med.cost;
      return acc;
    }, {} as Record<string, { count: number; value: number }>);

    // Category analysis
    const categoryStats = medications.reduce((acc, med) => {
      if (!acc[med.category]) acc[med.category] = { count: 0, stock: 0 };
      acc[med.category].count++;
      acc[med.category].stock += med.stock;
      return acc;
    }, {} as Record<string, { count: number; stock: number }>);

    // Expiry analysis (medications expiring within 6 months)
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    const expiringMeds = medications.filter(med => 
      new Date(med.expiryDate) <= sixMonthsFromNow && med.stock > 0
    );

    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [pharmacySortBy, setPharmacySortBy] = useState<'name' | 'stock' | 'expiry'>('name');
    const [showAddMedicationForm, setShowAddMedicationForm] = useState(false);

    // Filter and sort medications
    const filteredMedications = medications
      .filter(med => {
        const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'all' || med.category === filterCategory;
        const matchesStatus = filterStatus === 'all' || med.status === filterStatus;
        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        switch (pharmacySortBy) {
          case 'stock':
            return b.stock - a.stock;
          case 'expiry':
            return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
          case 'name':
          default:
            return a.name.localeCompare(b.name);
        }
      });

    const handleRestockMedication = (medicationId: string) => {
      const med = medications.find(m => m.id === medicationId);
      if (med) {
        handleSuccess(currentLanguage === 'french' 
          ? `Demande de réapprovisionnement pour ${med.name} envoyée au fournisseur ${med.supplier}`
          : `An aika bukata ga ${med.supplier} don ${med.name}`);
      }
    };

    const handleUpdateStock = (medicationId: string, newStock: number) => {
      const med = medications.find(m => m.id === medicationId);
      if (med) {
        handleSuccess(currentLanguage === 'french' 
          ? `Stock de ${med.name} mis à jour: ${newStock} unités`
          : `An sabunta ${med.name}: ${newStock} kashi`);
      }
    };

    return (
      <div className="space-y-6">
        {/* Pharmacy Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">
                💊 {currentLanguage === 'french' ? 'Gestion Pharmacie SahaCare' : 'Sarrafa Pharmacy SahaCare'}
              </h2>
              <p className="text-green-100 mt-2">
                {currentLanguage === 'french' 
                  ? 'Gestion complète des stocks et approvisionnements'
                  : 'Cikakken sarrafa kaya da kamar bayar da kaya'
                }
              </p>
            </div>
            <button
              onClick={() => setShowAddMedicationForm(!showAddMedicationForm)}
              className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
            >
              + {currentLanguage === 'french' ? 'Ajouter Médicament' : 'Kara Magani'}
            </button>
          </div>
        </div>

        {/* Key Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'Total Médicaments' : 'Jimillar Magunguna'}
                </p>
                <p className="text-3xl font-bold text-blue-600">{totalMedications}</p>
                <p className="text-sm text-gray-500">
                  {totalStock} {currentLanguage === 'french' ? 'unités en stock' : 'kashi a rumbu'}
                </p>
              </div>
              <div className="text-4xl text-blue-500">📦</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'Stock Correct' : 'Stock mai kyau'}
                </p>
                <p className="text-3xl font-bold text-green-600">{goodStockMeds.length}</p>
                <p className="text-sm text-gray-500">
                  {Math.round((goodStockMeds.length / totalMedications) * 100)}% {currentLanguage === 'french' ? 'du total' : 'na duka'}
                </p>
              </div>
              <div className="text-4xl text-green-500">✅</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'Stock Faible' : 'Stock kaɗan'}
                </p>
                <p className="text-3xl font-bold text-yellow-600">{lowStockMeds.length}</p>
                <p className="text-sm text-gray-500">
                  {currentLanguage === 'french' ? 'À réapprovisionner' : 'Ana bukatar kara'}
                </p>
              </div>
              <div className="text-4xl text-yellow-500">⚠️</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {currentLanguage === 'french' ? 'En Rupture' : 'Ba komai'}
                </p>
                <p className="text-3xl font-bold text-red-600">{outOfStockMeds.length}</p>
                <p className="text-sm text-gray-500">
                  {currentLanguage === 'french' ? 'Action urgente' : 'Gaggawa da sauri'}
                </p>
              </div>
              <div className="text-4xl text-red-500">🚨</div>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        {(lowStockMeds.length > 0 || outOfStockMeds.length > 0 || expiringMeds.length > 0) && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
            <div className="flex items-start">
              <div className="text-yellow-400 text-xl mr-3">⚠️</div>
              <div className="flex-1">
                <h4 className="text-yellow-800 font-medium mb-2">
                  {currentLanguage === 'french' ? 'Alertes Pharmacie' : 'Faɗakarwar Pharmacy'}
                </h4>
                <ul className="text-yellow-700 text-sm space-y-1">
                  {outOfStockMeds.length > 0 && (
                    <li>• {outOfStockMeds.length} {currentLanguage === 'french' ? 'médicaments en rupture de stock' : 'magunguna ba su da komai'}</li>
                  )}
                  {lowStockMeds.length > 0 && (
                    <li>• {lowStockMeds.length} {currentLanguage === 'french' ? 'médicaments avec stock faible' : 'magunguna da stock kaɗan'}</li>
                  )}
                  {expiringMeds.length > 0 && (
                    <li>• {expiringMeds.length} {currentLanguage === 'french' ? 'médicaments expirent dans 6 mois' : 'magunguna za su karε cikin watanni 6'}</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher médicament...' : 'Nemo magani...'}
                className="w-full border rounded-lg px-4 py-3 pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <span className="text-gray-400">🔍</span>
              </div>
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border rounded-lg px-4 py-3"
            >
              <option value="all">{currentLanguage === 'french' ? 'Toutes catégories' : 'Duk nau\'i'}</option>
              {Object.keys(categoryStats).map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border rounded-lg px-4 py-3"
            >
              <option value="all">{currentLanguage === 'french' ? 'Tous statuts' : 'Duk matsayi'}</option>
              <option value="good">{currentLanguage === 'french' ? 'Stock bon' : 'Stock mai kyau'}</option>
              <option value="low">{currentLanguage === 'french' ? 'Stock faible' : 'Stock kaɗan'}</option>
              <option value="out">{currentLanguage === 'french' ? 'En rupture' : 'Ba komai'}</option>
            </select>

            <select
              value={pharmacySortBy}
              onChange={(e) => setPharmacySortBy(e.target.value as any)}
              className="border rounded-lg px-4 py-3"
            >
              <option value="name">{currentLanguage === 'french' ? 'Trier par nom' : 'Tsara da suna'}</option>
              <option value="stock">{currentLanguage === 'french' ? 'Trier par stock' : 'Tsara da stock'}</option>
              <option value="expiry">{currentLanguage === 'french' ? 'Trier par expiration' : 'Tsara da karεwa'}</option>
            </select>
          </div>

          <div className="text-sm text-gray-600 mb-4">
            {currentLanguage === 'french' 
              ? `${filteredMedications.length} médicament(s) trouvé(s) sur ${totalMedications} total`
              : `${filteredMedications.length} magani(n) da aka samo daga ${totalMedications} jimillar`
            }
          </div>
        </div>

        {/* Medications Inventory */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-6 bg-gray-50 border-b">
            <h3 className="text-xl font-bold text-gray-900">
              📋 {currentLanguage === 'french' ? 'Inventaire des Médicaments' : 'Jerin Magunguna'}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Médicament' : 'Magani'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Catégorie' : 'Nau\'i'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Stock' : 'Stock'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Expiration' : 'Karεwa'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Fournisseur' : 'Mai bayarwa'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMedications.map((medication) => {
                  const isExpiring = new Date(medication.expiryDate) <= sixMonthsFromNow;
                  return (
                    <tr key={medication.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-2xl mr-3">💊</div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{medication.name}</div>
                            <div className="text-sm text-gray-500">{medication.cost} CFA → {medication.price} CFA</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {medication.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-bold">{medication.stock}</div>
                        <div className="text-sm text-gray-500">Seuil: {medication.threshold}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          medication.status === 'good' ? 'bg-green-100 text-green-800' :
                          medication.status === 'low' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {medication.status === 'good' ? (currentLanguage === 'french' ? 'Bon' : 'Mai kyau') :
                           medication.status === 'low' ? (currentLanguage === 'french' ? 'Faible' : 'Kaɗan') :
                           (currentLanguage === 'french' ? 'Rupture' : 'Ba komai')
                          }
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm ${isExpiring ? 'text-red-600 font-bold' : 'text-gray-900'}`}>
                          {new Date(medication.expiryDate).toLocaleDateString()}
                        </div>
                        {isExpiring && (
                          <div className="text-xs text-red-500">
                            {currentLanguage === 'french' ? 'Expire bientôt' : 'Yana kusa karεwa'}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{medication.supplier}</div>
                        <div className="text-sm text-gray-500">
                          {currentLanguage === 'french' ? 'Dern. réappro:' : 'Karshen kara:'} {new Date(medication.lastRestock).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleRestockMedication(medication.id)}
                          className={`px-3 py-1 rounded text-white text-xs ${
                            medication.status === 'out' ? 'bg-red-600 hover:bg-red-700' :
                            medication.status === 'low' ? 'bg-yellow-600 hover:bg-yellow-700' :
                            'bg-green-600 hover:bg-green-700'
                          }`}
                        >
                          📦 {currentLanguage === 'french' ? 'Réappro' : 'Kara'}
                        </button>
                        <button
                          onClick={() => {
                            const newStock = prompt(currentLanguage === 'french' ? 'Nouveau stock:' : 'Sabon stock:', medication.stock.toString());
                            if (newStock && !isNaN(Number(newStock))) {
                              handleUpdateStock(medication.id, Number(newStock));
                            }
                          }}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                        >
                          📝 {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredMedications.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔍</div>
              <p className="text-gray-500">
                {currentLanguage === 'french' ? 'Aucun médicament trouvé' : 'Ba a sami magani ba'}
              </p>
            </div>
          )}
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Supplier Analysis */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              🏢 {currentLanguage === 'french' ? 'Analyse Fournisseurs' : 'Nazarin Masu bayarwa'}
            </h3>
            <div className="space-y-4">
              {Object.entries(supplierStats)
                .sort(([,a], [,b]) => b.value - a.value)
                .map(([supplier, stats]) => (
                  <div key={supplier} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{supplier}</div>
                      <div className="text-xs text-gray-500">
                        {stats.count} {currentLanguage === 'french' ? 'médicaments' : 'magunguna'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">{Math.round(stats.value / 1000)}K CFA</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((stats.value / totalValue) * 100)}% {currentLanguage === 'french' ? 'du total' : 'na jimillar'}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              📊 {currentLanguage === 'french' ? 'Répartition par Catégorie' : 'Rabon da Nau\'i'}
            </h3>
            <div className="space-y-4">
              {Object.entries(categoryStats)
                .sort(([,a], [,b]) => b.stock - a.stock)
                .map(([category, stats]) => {
                  const percentage = Math.round((stats.stock / totalStock) * 100);
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{category}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold">{stats.stock}</span>
                          <span className="text-xs text-gray-500">({percentage}%)</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => {
                const csvContent = medications.map(med => [
                  med.name, med.category, med.stock, med.threshold, med.status, 
                  med.cost, med.price, med.supplier, med.lastRestock, med.expiryDate
                ].join(',')).join('\n');
                const headers = 'Nom,Catégorie,Stock,Seuil,Statut,Coût,Prix,Fournisseur,Dernier Réappro,Expiration\n';
                const blob = new Blob([headers + csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `inventaire-pharmacie-${new Date().toISOString().split('T')[0]}.csv`;
                link.click();
                handleSuccess(currentLanguage === 'french' ? 'Inventaire exporté!' : 'An export inventory!');
              }}
              className="bg-blue-100 text-blue-700 p-4 rounded-lg hover:bg-blue-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Export CSV' : 'Export CSV'}
              </div>
            </button>

            <button
              onClick={() => {
                const alertMeds = [...lowStockMeds, ...outOfStockMeds];
                if (alertMeds.length > 0) {
                  handleWarning(currentLanguage === 'french' 
                    ? `${alertMeds.length} médicaments nécessitent attention`
                    : `Magunguna ${alertMeds.length} suna bukatar hankali`);
                } else {
                  handleSuccess(currentLanguage === 'french' ? 'Tous les stocks sont corrects!' : 'Duk stock suna da kyau!');
                }
              }}
              className="bg-yellow-100 text-yellow-700 p-4 rounded-lg hover:bg-yellow-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">🚨</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Vérif. Alertes' : 'Duba Faɗakarwa'}
              </div>
            </button>

            <button
              onClick={() => {
                handleInfo(currentLanguage === 'french' 
                  ? 'Génération des commandes de réapprovisionnement...'
                  : 'Ana shirya oda na kara kaya...');
              }}
              className="bg-green-100 text-green-700 p-4 rounded-lg hover:bg-green-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">📦</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Commandes' : 'Yin Oda'}
              </div>
            </button>

            <button
              onClick={() => {
                setCurrentView('prescriptions');
                handleInfo(currentLanguage === 'french' ? 'Navigation vers les ordonnances' : 'Zuwa magunguna');
              }}
              className="bg-purple-100 text-purple-700 p-4 rounded-lg hover:bg-purple-200 transition-colors text-center"
            >
              <div className="text-2xl mb-2">💊</div>
              <div className="text-sm font-medium">
                {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderReports = () => {
    // Calculate real-time statistics from actual data
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    
    // Daily statistics
    const todayAppointments = appointments.filter(apt => apt.date === today);
    const todayCompleted = todayAppointments.filter(apt => apt.status === 'completed');
    const todayRevenue = todayCompleted.length * 15000; // 15,000 CFA per consultation
    
    // Monthly statistics
    const monthlyAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === thisMonth && aptDate.getFullYear() === thisYear;
    });
    const monthlyCompleted = monthlyAppointments.filter(apt => apt.status === 'completed');
    const monthlyRevenue = monthlyCompleted.length * 15000;
    const completionRate = monthlyAppointments.length > 0 
      ? Math.round((monthlyCompleted.length / monthlyAppointments.length) * 100) 
      : 0;
    
    // New patients this month
    const newPatientsThisMonth = patients.filter(patient => {
      const patientDate = new Date(patient.createdAt);
      return patientDate.getMonth() === thisMonth && patientDate.getFullYear() === thisYear;
    });
    
    // Service statistics
    const serviceStats = appointments.reduce((acc, apt) => {
      acc[apt.service] = (acc[apt.service] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topServices = Object.entries(serviceStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
    
    // Regional distribution
    const regionStats = patients.reduce((acc, patient) => {
      acc[patient.region] = (acc[patient.region] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    // Age demographics
    const ageGroups = patients.reduce((acc, patient) => {
      if (patient.age < 18) acc.children++;
      else if (patient.age < 60) acc.adults++;
      else acc.seniors++;
      return acc;
    }, { children: 0, adults: 0, seniors: 0 });
    
    // Gender distribution
    const genderStats = patients.reduce((acc, patient) => {
      acc[patient.gender] = (acc[patient.gender] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    // Generate report functions
    const generateDailyReport = () => {
      const reportData = {
        date: today,
        appointments: todayAppointments.length,
        completed: todayCompleted.length,
        revenue: todayRevenue,
        patients: todayAppointments.map(apt => apt.patientName).join(', ')
      };
      
      const csvContent = [
        ['Date', 'Total Appointments', 'Completed', 'Revenue (CFA)', 'Patients'],
        [reportData.date, reportData.appointments.toString(), reportData.completed.toString(), reportData.revenue.toString(), reportData.patients]
      ].map(row => row.join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `rapport-journalier-${today}.csv`;
      link.click();
      
      handleSuccess(currentLanguage === 'french' 
        ? 'Rapport journalier téléchargé avec succès!' 
        : 'An sauke rahoton yau cikin nasara!');
    };
    
    const generateMonthlyReport = () => {
      const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
      const reportData = [
        ['Rapport Mensuel', monthNames[thisMonth] + ' ' + thisYear],
        ['Total Rendez-vous', monthlyAppointments.length.toString()],
        ['Consultations terminées', monthlyCompleted.length.toString()],
        ['Taux de completion', completionRate + '%'],
        ['Revenus totaux (CFA)', monthlyRevenue.toString()],
        ['Nouveaux patients', newPatientsThisMonth.length.toString()],
        [''],
        ['Services les plus demandés', ''],
        ...topServices.map(([service, count]) => [service, count.toString()]),
        [''],
        ['Distribution régionale', ''],
        ...Object.entries(regionStats).map(([region, count]) => [region, count.toString()])
      ];
      
      const csvContent = reportData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `rapport-mensuel-${thisYear}-${(thisMonth + 1).toString().padStart(2, '0')}.csv`;
      link.click();
      
      handleSuccess(currentLanguage === 'french' 
        ? 'Rapport mensuel téléchargé avec succès!' 
        : 'An sauke rahoton wata cikin nasara!');
    };
    
    const generateFinancialReport = () => {
      const financialData = [
        ['Rapport Financier', monthNames[thisMonth] + ' ' + thisYear],
        ['Revenus consultations (CFA)', monthlyRevenue.toString()],
        ['Nombre de consultations facturées', monthlyCompleted.length.toString()],
        ['Prix moyen par consultation (CFA)', '15000'],
        ['Revenus journaliers moyens (CFA)', Math.round(monthlyRevenue / new Date().getDate()).toString()],
        [''],
        ['Détail par service', ''],
        ...topServices.map(([service, count]) => [service, (count * 15000).toString() + ' CFA'])
      ];
      
      const csvContent = financialData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `rapport-financier-${thisYear}-${(thisMonth + 1).toString().padStart(2, '0')}.csv`;
      link.click();
      
      handleSuccess(currentLanguage === 'french' 
        ? 'Rapport financier téléchargé avec succès!' 
        : 'An sauke rahoton kudi cikin nasara!');
    };
    
    const generatePatientReport = () => {
      const patientData = [
        ['Rapport Patients', monthNames[thisMonth] + ' ' + thisYear],
        ['Total patients actifs', patients.length.toString()],
        ['Nouveaux patients ce mois', newPatientsThisMonth.length.toString()],
        [''],
        ['Démographie par âge', ''],
        ['Enfants (0-17 ans)', ageGroups.children.toString()],
        ['Adultes (18-59 ans)', ageGroups.adults.toString()],
        ['Seniors (60+ ans)', ageGroups.seniors.toString()],
        [''],
        ['Distribution par genre', ''],
        ['Masculin', (genderStats['M'] || 0).toString()],
        ['Féminin', (genderStats['F'] || 0).toString()],
        [''],
        ['Distribution régionale', ''],
        ...Object.entries(regionStats).map(([region, count]) => [region, count.toString()])
      ];
      
      const csvContent = patientData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `rapport-patients-${thisYear}-${(thisMonth + 1).toString().padStart(2, '0')}.csv`;
      link.click();
      
      handleSuccess(currentLanguage === 'french' 
        ? 'Rapport patients téléchargé avec succès!' 
        : 'An sauke rahoton marasa lafiya cikin nasara!');
    };
    
    const monthNames = currentLanguage === 'french' 
      ? ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
      : ['Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni', 'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'];
    
    return (
      <div className="space-y-6">
        {/* Header with Quick Stats */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-lg shadow text-white">
          <h3 className="text-2xl font-bold mb-4">
            📊 {currentLanguage === 'french' ? 'Rapports et Analyses' : 'Rahotanni da Nazari'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <div className="text-2xl font-bold">{todayAppointments.length}</div>
              <div className="text-sm opacity-90">
                {currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Aloka Yau'}
              </div>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <div className="text-2xl font-bold">{monthlyAppointments.length}</div>
              <div className="text-sm opacity-90">
                {currentLanguage === 'french' ? 'RDV ce mois' : 'Aloka wannan wata'}
              </div>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <div className="text-2xl font-bold">{completionRate}%</div>
              <div className="text-sm opacity-90">
                {currentLanguage === 'french' ? 'Taux réussite' : 'Adadin nasara'}
              </div>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <div className="text-2xl font-bold">{Math.round(monthlyRevenue / 1000)}K</div>
              <div className="text-sm opacity-90">
                {currentLanguage === 'french' ? 'Revenus (CFA)' : 'Kudade (CFA)'}
              </div>
            </div>
          </div>
        </div>
        
        {/* Report Generation Buttons */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-xl font-bold mb-4">
            📋 {currentLanguage === 'french' ? 'Génération de Rapports' : 'Shirya Rahotanni'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button 
              onClick={generateDailyReport}
              className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition-colors hover-scale"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold">
                {currentLanguage === 'french' ? 'Rapport Journalier' : 'Rahoton Yau'}
              </div>
              <div className="text-sm opacity-90 mt-1">
                {currentLanguage === 'french' ? 'Activité du jour' : 'Ayyukan yau'}
              </div>
            </button>
            
            <button 
              onClick={generateMonthlyReport}
              className="bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition-colors hover-scale"
            >
              <div className="text-2xl mb-2">📈</div>
              <div className="font-semibold">
                {currentLanguage === 'french' ? 'Rapport Mensuel' : 'Rahoton Wata'}
              </div>
              <div className="text-sm opacity-90 mt-1">
                {currentLanguage === 'french' ? 'Analyse complète' : 'Cikakkiyar nazari'}
              </div>
            </button>
            
            <button 
              onClick={generateFinancialReport}
              className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition-colors hover-scale"
            >
              <div className="text-2xl mb-2">💰</div>
              <div className="font-semibold">
                {currentLanguage === 'french' ? 'Rapport Financier' : 'Rahoton Kudi'}
              </div>
              <div className="text-sm opacity-90 mt-1">
                {currentLanguage === 'french' ? 'Revenus et coûts' : 'Kudade da kashe'}
              </div>
            </button>
            
            <button 
              onClick={generatePatientReport}
              className="bg-yellow-600 text-white p-4 rounded-lg hover:bg-yellow-700 transition-colors hover-scale"
            >
              <div className="text-2xl mb-2">👥</div>
              <div className="font-semibold">
                {currentLanguage === 'french' ? 'Rapport Patients' : 'Rahoton Marasa Lafiya'}
              </div>
              <div className="text-sm opacity-90 mt-1">
                {currentLanguage === 'french' ? 'Démographie' : 'Bayanai'}
              </div>
            </button>
          </div>
        </div>
        
        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Monthly Statistics */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4 flex items-center">
              📅 {currentLanguage === 'french' ? 'Statistiques de ' + monthNames[thisMonth] : 'Kididdigen ' + monthNames[thisMonth]}
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium">
                  {currentLanguage === 'french' ? 'Total consultations:' : 'Jimillar shawarwari:'}
                </span>
                <span className="text-xl font-bold text-blue-600">{monthlyAppointments.length}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium">
                  {currentLanguage === 'french' ? 'Consultations terminées:' : 'Shawarwarin da aka gama:'}
                </span>
                <span className="text-xl font-bold text-green-600">{monthlyCompleted.length}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium">
                  {currentLanguage === 'french' ? 'Nouveaux patients:' : 'Sabbin marasa lafiya:'}
                </span>
                <span className="text-xl font-bold text-purple-600">{newPatientsThisMonth.length}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium">
                  {currentLanguage === 'french' ? 'Taux de completion:' : 'Adadin nasara:'}
                </span>
                <span className="text-xl font-bold text-yellow-600">{completionRate}%</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">
                  {currentLanguage === 'french' ? 'Revenus estimés:' : 'Kudaden da aka samo:'}
                </span>
                <span className="text-xl font-bold text-gray-700">{monthlyRevenue.toLocaleString()} CFA</span>
              </div>
            </div>
          </div>
          
          {/* Top Services */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4 flex items-center">
              🏆 {currentLanguage === 'french' ? 'Services les Plus Demandés' : 'Ayyukan da Ake Nema'}
            </h4>
            <div className="space-y-3">
              {topServices.map(([service, count], index) => {
                const percentage = monthlyAppointments.length > 0 
                  ? Math.round((count / monthlyAppointments.length) * 100) 
                  : 0;
                const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-red-500'];
                
                return (
                  <div key={service} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm">{service}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold">{count}</span>
                        <span className="text-xs text-gray-500">({percentage}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`${colors[index]} h-2 rounded-full transition-all duration-300`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* Demographics and Regional Analysis */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Age Demographics */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              🎂 {currentLanguage === 'french' ? 'Répartition par Âge' : 'Rabon Shekarun'}
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span>{currentLanguage === 'french' ? 'Enfants (0-17)' : 'Yara (0-17)'}</span>
                </div>
                <span className="font-bold">{ageGroups.children}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span>{currentLanguage === 'french' ? 'Adultes (18-59)' : 'Manya (18-59)'}</span>
                </div>
                <span className="font-bold">{ageGroups.adults}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-purple-500 rounded"></div>
                  <span>{currentLanguage === 'french' ? 'Seniors (60+)' : 'Tsofaffi (60+)'}</span>
                </div>
                <span className="font-bold">{ageGroups.seniors}</span>
              </div>
            </div>
          </div>
          
          {/* Gender Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              ⚧ {currentLanguage === 'french' ? 'Répartition par Genre' : 'Rabon Jinsi'}
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">👨</span>
                  <span>{currentLanguage === 'french' ? 'Masculin' : 'Namiji'}</span>
                </div>
                <span className="text-xl font-bold text-blue-600">{genderStats['M'] || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-pink-50 rounded">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">👩</span>
                  <span>{currentLanguage === 'french' ? 'Féminin' : 'Mace'}</span>
                </div>
                <span className="text-xl font-bold text-pink-600">{genderStats['F'] || 0}</span>
              </div>
            </div>
          </div>
          
          {/* Regional Top 3 */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-lg font-bold mb-4">
              🗺️ {currentLanguage === 'french' ? 'Top Régions' : 'Manyan Yankuna'}
            </h4>
            <div className="space-y-3">
              {Object.entries(regionStats)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 3)
                .map(([region, count], index) => {
                  const medals = ['🥇', '🥈', '🥉'];
                  const percentage = Math.round((count / patients.length) * 100);
                  
                  return (
                    <div key={region} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{medals[index]}</span>
                        <span className="font-medium">{region}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{count}</div>
                        <div className="text-xs text-gray-500">{percentage}%</div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-lg font-bold mb-4">
            ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
          </h4>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => {
                setCurrentView('patients');
                handleInfo(currentLanguage === 'french' ? 'Navigation vers la gestion des patients' : 'Zuwa sashen sarrafa marasa lafiya');
              }}
              className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
            >
              👥 {currentLanguage === 'french' ? 'Voir Patients' : 'Duba Marasa Lafiya'}
            </button>
            
            <button 
              onClick={() => {
                setCurrentView('appointments');
                handleInfo(currentLanguage === 'french' ? 'Navigation vers la gestion des RDV' : 'Zuwa sashen sarrafa alokoki');
              }}
              className="bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors"
            >
              📅 {currentLanguage === 'french' ? 'Voir RDV' : 'Duba Alokoki'}
            </button>
            
            <button 
              onClick={() => {
                setCurrentView('admin');
                handleInfo(currentLanguage === 'french' ? 'Navigation vers l\'administration' : 'Zuwa sashen gudanarwa');
              }}
              className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-200 transition-colors"
            >
              ⚙️ {currentLanguage === 'french' ? 'Administration' : 'Gudanarwa'}
            </button>
            
            <button 
              onClick={() => {
                handleSuccess(currentLanguage === 'french' ? 'Données actualisées!' : 'An sabunta bayanai!');
              }}
              className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg hover:bg-yellow-200 transition-colors"
            >
              🔄 {currentLanguage === 'french' ? 'Actualiser' : 'Sabunta'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold mb-4">Paramètres du système</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-bold mb-3">Configuration générale</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Langue par défaut</span>
                <select className="border rounded px-2 py-1">
                  <option>Français</option>
                  <option>Hausa</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Fuseau horaire</span>
                <select className="border rounded px-2 py-1">
                  <option>Africa/Niamey</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Notifications SMS</span>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-3">Paramètres USSD</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Code USSD</span>
                <span className="font-mono">*99#</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Timeout session</span>
                <span>30 secondes</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <span>Service actif</span>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <button 
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Paramètres sauvegardés avec succès!' : 'An adana saitunan cikin nasara!')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            💾 {currentLanguage === 'french' ? 'Sauvegarder les paramètres' : 'Adana Saitunan'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderPayments = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold mb-4">Gestion des Paiements</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h4 className="font-bold text-green-900 mb-2">💰 Aujourd'hui</h4>
            <p className="text-2xl font-bold text-green-700">45K</p>
            <p className="text-sm text-green-600">CFA</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-bold text-blue-900 mb-2">📆 Ce mois</h4>
            <p className="text-2xl font-bold text-blue-700">850K</p>
            <p className="text-sm text-blue-600">CFA</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h4 className="font-bold text-purple-900 mb-2">📈 Transactions</h4>
            <p className="text-2xl font-bold text-purple-700">234</p>
            <p className="text-sm text-purple-600">Ce mois</p>
          </div>
        </div>
        
        <div className="space-y-3">
          {[
            { patient: 'Aminatou Abdou', amount: '5000', method: 'Airtel Money', status: 'completed', date: '2024-01-15' },
            { patient: 'Ibrahim Mahaman', amount: '10000', method: 'Moov Money', status: 'completed', date: '2024-01-15' },
            { patient: 'Fatima Boubacar', amount: '7500', method: 'Espèces', status: 'pending', date: '2024-01-14' }
          ].map((payment, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium">{payment.patient}</p>
                <p className="text-sm text-gray-600">{payment.method} • {payment.date}</p>
              </div>
              <div className="text-center">
                <p className="font-bold">{payment.amount} CFA</p>
                <p className={`text-xs px-2 py-1 rounded ${
                  payment.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {payment.status === 'completed' ? t.completed : t.pending}
                </p>
              </div>
              <button 
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                onClick={() => handleSuccess(currentLanguage === 'french' ? `Reçu généré pour ${payment.patient}` : `Takarda ta ${payment.patient} ta fito`)}
              >
                📋
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUSSD = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold mb-4">Test USSD Gateway</h3>
        <p className="text-gray-600 mb-6">
          Testez le système de rendez-vous *99# avec l'interface simulée ci-dessous
        </p>
        
        {!ussdActive ? (
          <div className="text-center">
            <button 
              onClick={startUSSD}
              className="bg-green-600 text-white px-8 py-3 rounded-lg text-lg font-bold hover:bg-green-700"
            >
              📱 {t.startTest}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-900 text-green-400 font-mono p-4 rounded-lg">
              <div className="text-center text-yellow-400 mb-2">
                📱 *99# USSD Session
              </div>
              <div className="whitespace-pre-line text-center">
                {ussdScreen}
              </div>
              <div className="mt-4 text-center text-sm text-gray-400">
                {ussdInput || 'Entrez un chiffre...'}█
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1,2,3,4,5,6,7,8,9,'*',0,'#'].map(key => (
                <button
                  key={key}
                  onClick={() => handleUSSDKey(key.toString())}
                  className="aspect-square bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg text-xl font-bold"
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleUSSDKey('CLEAR')}
                className="py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded"
              >
                Effacer
              </button>
              <button
                onClick={() => handleUSSDKey('SEND')}
                className="py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded"
              >
                Envoyer
              </button>
              <button
                onClick={() => handleUSSDKey('END')}
                className="py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded"
              >
                {t.endTest}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return renderDashboard();
      case 'patients': return renderPatients();
      case 'appointments': return renderAppointments();
      case 'ussd': return renderUSSD();
      case 'payments': return renderPayments();
      case 'admin': return renderAdmin();
      case 'prescriptions': return renderPrescriptions();
      case 'pharmacy': return renderPharmacy();
      case 'reports': return renderReports();
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              🇳🇪 SahaCare
            </h1>
            <div className="flex items-center space-x-4">
              {/* Notification Bell */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setShowNotificationPanel(!showNotificationPanel)}
                  className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <span className="text-xl">🔔</span>
                  {notifications.some(n => !n.read) && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full notification-badge">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {/* Notification Panel */}
                {showNotificationPanel && (
                  <div className="absolute right-0 top-12 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">
                          {currentLanguage === 'french' ? 'Notifications' : 'Sanarwa'}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-blue-600 hover:text-blue-800"
                          >
                            {currentLanguage === 'french' ? 'Tout lire' : 'Karanta duka'}
                          </button>
                          <button
                            onClick={clearAllNotifications}
                            className="text-xs text-red-600 hover:text-red-800"
                          >
                            {currentLanguage === 'french' ? 'Effacer' : 'Share'}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto notification-scroll">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          {currentLanguage === 'french' ? 'Aucune notification' : 'Babu sanarwa'}
                        </div>
                      ) : (
                        notifications.map(notification => (
                          <div
                            key={notification.id}
                            className={`p-3 border-b border-gray-100 hover:bg-gray-50 ${
                              !notification.read ? 'bg-blue-50' : ''
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <span className="text-lg flex-shrink-0 mt-1">
                                {notification.type === 'success' && '✅'}
                                {notification.type === 'error' && '❌'}
                                {notification.type === 'warning' && '⚠️'}
                                {notification.type === 'info' && 'ℹ️'}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-medium text-gray-900 truncate">
                                    {notification.title}
                                  </h4>
                                  <button
                                    onClick={() => removeNotification(notification.id)}
                                    className="text-gray-400 hover:text-gray-600 ml-2"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">
                                  {notification.message}
                                </p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-xs text-gray-400">
                                    {notification.timestamp.toLocaleTimeString()}
                                  </span>
                                  {notification.action && (
                                    <button
                                      onClick={() => {
                                        notification.action?.onClick();
                                        markAsRead(notification.id);
                                      }}
                                      className="text-xs text-blue-600 hover:text-blue-800"
                                    >
                                      {notification.action.label}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCurrentLanguage(currentLanguage === 'hausa' ? 'french' : 'hausa')}
                className="bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded text-sm"
              >
                {currentLanguage === 'hausa' ? '🇫🇷 Français' : '🏴 Hausa'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap space-x-1">
            {[
              { id: 'dashboard', label: t.dashboard, icon: '📊' },
              { id: 'patients', label: t.patients, icon: '👥' },
              { id: 'appointments', label: t.appointments, icon: '📅' },
              { id: 'ussd', label: t.ussd, icon: '📱' },
              { id: 'payments', label: t.payments, icon: '💳' },
              { id: 'admin', label: t.admin, icon: '⚙️' },
              { id: 'prescriptions', label: t.prescriptions, icon: '💊' },
              { id: 'pharmacy', label: t.pharmacy, icon: '🏥' },
              { id: 'reports', label: t.reports, icon: '📈' },
              { id: 'settings', label: t.settings, icon: '🔧' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-t-lg ${
                  currentView === item.id
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto py-8 px-4 text-center">
          <p className="text-gray-600 font-medium">
            🇳🇪 SahaCare - {currentLanguage === 'hausa' 
              ? 'Tsarin kiwon lafiya na Niger' 
              : 'Système de santé du Niger'
            }
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {currentLanguage === 'hausa'
              ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
              : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
            }
          </p>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {notifications
          .filter(n => n.type === 'success' || n.type === 'error')
          .slice(0, 3)
          .map(notification => (
            <div
              key={notification.id}
              className={`
                max-w-sm p-4 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out
                ${notification.type === 'success' 
                  ? 'bg-green-500 text-white' 
                  : 'bg-red-500 text-white'
                }
                animate-pulse
              `}
              style={{
                animation: 'slideIn 0.3s ease-out, fadeOut 0.3s ease-out 4.7s'
              }}
            >
              <div className="flex items-start space-x-3">
                <span className="text-lg">
                  {notification.type === 'success' ? '✅' : '❌'}
                </span>
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  <p className="text-sm opacity-90 mt-1">{notification.message}</p>
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="text-white hover:text-gray-200 opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
      </div>

      {/* Loading overlay for better UX */}
      {(showPatientForm || showAppointmentForm || showPrescriptionForm) && (
        <div className="fixed inset-0 bg-black bg-opacity-20 z-40 flex items-center justify-center">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-700">
                {currentLanguage === 'french' ? 'Chargement...' : 'Ana loda...'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
            transform: translateX(100%);
          }
        }

        /* Improved button hover effects */
        .hover-scale:hover {
          transform: scale(1.05);
        }

        /* Custom scrollbar for notification panel */
        .notification-scroll::-webkit-scrollbar {
          width: 6px;
        }

        .notification-scroll::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }

        .notification-scroll::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }

        .notification-scroll::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        /* Pulse animation for unread notifications */
        .notification-badge {
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
};

export default StableWorkingApp;