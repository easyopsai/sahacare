import React, { useState, useEffect } from 'react';

// Import components from the existing app
import PatientSearch from './components/common/PatientSearch/PatientSearch';
import EmergencyPrint from './components/dashboard/EmergencyPrint/EmergencyPrint';
import AppointmentGrid from './components/dashboard/AppointmentGrid/AppointmentGrid';
import ReminderManagement from './components/dashboard/ReminderManagement/ReminderManagement';
import { useAppointments } from './hooks/useAppointments';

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
  department: string;
}

// Import the Appointment interface from the hook file instead of redefining it
type AppointmentDisplay = {
  id: string;
  appointmentNumber: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  appointmentDate: string;
  time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  priority: 'normal' | 'high' | 'urgent';
  totalCost: number;
  duration: number;
  notes?: string;
  type: 'Routine Check-Up' | 'Follow-Up Visit' | 'Emergency' | 'Consultation';
}

interface HealthReport {
  id: string;
  filename: string;
  size: string;
  type: 'blood_test' | 'cardiac_report' | 'xray' | 'other';
  uploadDate: string;
}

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

interface Prescription {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  dateIssued: string;
  status: 'active' | 'completed' | 'cancelled';
  medications: Array<{
    medicationId: string;
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }>;
  diagnosis: string;
  notes?: string;
}

const Design1FunctionalApp: React.FC = () => {
  // View management
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin' | 'patient-arrival' | 'emergency-print' | 'week-glance' | 'reminder-management'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Modal states
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showMedicationForm, setShowMedicationForm] = useState(false);

  // Calendar and date management
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(20);
  const [showCalendar, setShowCalendar] = useState(false);

  // Patient management
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'M' | 'F'>('all');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  // Appointment filtering and details
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'scheduled' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentDisplay | null>(null);
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);

  // Patient Arrival management
  const [arrivalSearch, setArrivalSearch] = useState('');
  const [arrivalStatusFilter, setArrivalStatusFilter] = useState<'all' | 'scheduled' | 'arrived' | 'late' | 'no_show'>('all');
  const [selectedArrivalAppointment, setSelectedArrivalAppointment] = useState<any>(null);
  const [showUndoNotification, setShowUndoNotification] = useState<{
    show: boolean;
    appointmentId: string;
    originalStatus: string;
    countdown: number;
  }>({ show: false, appointmentId: '', originalStatus: '', countdown: 10 });
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'warning' | 'info';
    message: string;
    timestamp: Date;
  }>>([]);

  // Prescription management
  const [prescriptionSearch, setPrescriptionSearch] = useState('');
  const [prescriptionStatusFilter, setPrescriptionStatusFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [showPrescriptionDetails, setShowPrescriptionDetails] = useState(false);

  // Pharmacy management
  const [medicationSearch, setMedicationSearch] = useState('');
  const [medicationCategoryFilter, setMedicationCategoryFilter] = useState<'all' | 'antibiotic' | 'painkiller' | 'antihistamine' | 'antihypertensive' | 'antidiabetic' | 'other'>('all');
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [showMedicationDetails, setShowMedicationDetails] = useState(false);

  // Administration management
  const [adminSection, setAdminSection] = useState<'users' | 'settings' | 'reports' | 'audit'>('users');

  // Appointment management hook
  const { appointments: hookAppointments, loading: appointmentsLoading, error: appointmentsError, updateAppointmentStatus } = useAppointments(currentDate);

  // Transform hook appointments to display format
  const transformAppointmentToDisplay = (appointment: any): AppointmentDisplay => {
    const serviceTypeMap = {
      'general': 'Médecine Générale',
      'pediatric': 'Pédiatrie',
      'antenatal': 'Soins Prénatals',
      'emergency': 'Urgence',
      'follow-up': 'Suivi'
    };

    const statusMap = {
      'confirmed': 'confirmed' as const,
      'arrived': 'confirmed' as const,
      'no-show': 'cancelled' as const,
      'completed': 'completed' as const,
      'cancelled': 'cancelled' as const
    };

    const typeMap = {
      'general': 'Routine Check-Up' as const,
      'pediatric': 'Routine Check-Up' as const,
      'antenatal': 'Follow-Up Visit' as const,
      'emergency': 'Emergency' as const,
      'follow-up': 'Follow-Up Visit' as const
    };

    return {
      id: appointment.id,
      appointmentNumber: `APT${appointment.id.padStart(6, '0')}`,
      patientName: appointment.patientName,
      doctorName: 'Dr. Amara', // Default doctor for now
      serviceName: serviceTypeMap[appointment.serviceType] || appointment.serviceType,
      appointmentDate: appointment.appointmentTime.toISOString().split('T')[0],
      time: appointment.appointmentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      status: statusMap[appointment.status] || 'scheduled',
      priority: 'normal' as const,
      totalCost: 15000, // Default cost in CFA
      duration: appointment.duration,
      notes: appointment.notes,
      type: typeMap[appointment.serviceType] || 'Consultation'
    };
  };

  const appointments = hookAppointments.map(transformAppointmentToDisplay);

  // Filter appointments based on search and status
  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointmentSearch === '' ||
      appointment.patientName.toLowerCase().includes(appointmentSearch.toLowerCase()) ||
      appointment.doctorName.toLowerCase().includes(appointmentSearch.toLowerCase()) ||
      appointment.serviceName.toLowerCase().includes(appointmentSearch.toLowerCase()) ||
      appointment.appointmentNumber.toLowerCase().includes(appointmentSearch.toLowerCase());

    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Enhanced mock data - dynamic and updatable
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: '1',
      patientNumber: 'PAT240001',
      firstName: 'Aminatou',
      lastName: 'Abdou',
      dateOfBirth: '1985-03-15',
      gender: 'F',
      phone: '+22770123456',
      emergencyContact: '+22770987654',
      address: 'Quartier Plateau, Niamey',
      preferredLanguage: 'french',
      department: 'General Medicine',
      medicalHistory: 'Hypertension, Diabète Type 2',
      allergies: 'Pénicilline',
      lastVisit: '2024-11-15'
    },
    {
      id: '2',
      patientNumber: 'PAT240002',
      firstName: 'Ibrahim',
      lastName: 'Mahaman',
      dateOfBirth: '1992-07-22',
      gender: 'M',
      phone: '+22770234567',
      emergencyContact: '+22770876543',
      address: 'Quartier Liberté, Niamey',
      preferredLanguage: 'hausa',
      department: 'Emergency Medicine',
      lastVisit: '2024-11-20'
    },
    {
      id: '3',
      patientNumber: 'PAT240003',
      firstName: 'Zeinabou',
      lastName: 'Issoufou',
      dateOfBirth: '1978-11-08',
      gender: 'F',
      phone: '+22770345678',
      emergencyContact: '+22770765432',
      address: 'Quartier Gamkallé, Niamey',
      preferredLanguage: 'french',
      department: 'Internal Medicine',
      medicalHistory: 'Asthme bronchique',
      lastVisit: '2024-11-18'
    }
  ]);


  const [healthReports, setHealthReports] = useState<HealthReport[]>([
    {
      id: '1',
      filename: 'blood_test_2024_06_15.pdf',
      size: '1.45 MB',
      type: 'blood_test',
      uploadDate: '2024-06-15'
    },
    {
      id: '2',
      filename: 'cardiac_rprt_28_05_10.pdf',
      size: '5.60 MB',
      type: 'cardiac_report',
      uploadDate: '2024-05-28'
    }
  ]);

  const [medications, setMedications] = useState<Medication[]>([
    { id: 'MED001', name: 'Paracétamol', dosage: '500mg', type: 'tablet', category: 'painkiller', stock: 500, price: 50, description: 'Antalgique et antipyrétique' },
    { id: 'MED002', name: 'Amoxicilline', dosage: '250mg', type: 'capsule', category: 'antibiotic', stock: 200, price: 150, description: 'Antibiotique à large spectre' },
    { id: 'MED003', name: 'Salbutamol', dosage: '100mcg', type: 'inhaler', category: 'other', stock: 50, price: 2500, description: 'Bronchodilatateur pour l\'asthme' },
    { id: 'MED004', name: 'Métronidazole', dosage: '500mg', type: 'tablet', category: 'antibiotic', stock: 150, price: 75, description: 'Antibiotique et antiparasitaire' },
    { id: 'MED005', name: 'Oméprazole', dosage: '20mg', type: 'capsule', category: 'other', stock: 300, price: 100, description: 'Inhibiteur de la pompe à protons' },
    { id: 'MED006', name: 'Cétirizine', dosage: '10mg', type: 'tablet', category: 'antihistamine', stock: 250, price: 60, description: 'Antihistaminique H1' }
  ]);

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
    {
      id: 'PRESC001',
      prescriptionNumber: 'ORD-2024-001',
      patientName: 'Aminatou Abdou',
      patientId: 'P001',
      doctorName: 'Dr. Fatima Issoufou',
      dateIssued: '2024-01-15',
      status: 'active',
      diagnosis: 'Infection respiratoire haute',
      medications: [
        {
          medicationId: 'MED002',
          name: 'Amoxicilline',
          dosage: '250mg',
          frequency: '3 fois par jour',
          duration: '7 jours',
          instructions: 'À prendre après les repas'
        },
        {
          medicationId: 'MED001',
          name: 'Paracétamol',
          dosage: '500mg',
          frequency: '3 fois par jour si besoin',
          duration: '5 jours',
          instructions: 'En cas de fièvre ou douleur'
        }
      ],
      notes: 'Revoir dans 1 semaine si les symptômes persistent'
    },
    {
      id: 'PRESC002',
      prescriptionNumber: 'ORD-2024-002',
      patientName: 'Ibrahim Moussa',
      patientId: 'P002',
      doctorName: 'Dr. Aminata Diallo',
      dateIssued: '2024-01-14',
      status: 'completed',
      diagnosis: 'Asthme bronchique',
      medications: [
        {
          medicationId: 'MED003',
          name: 'Salbutamol',
          dosage: '100mcg',
          frequency: '2 inhalations selon besoin',
          duration: '30 jours',
          instructions: 'En cas de crise ou avant effort'
        }
      ],
      notes: 'Patient éduqué sur l\'utilisation de l\'inhalateur'
    },
    {
      id: 'PRESC003',
      prescriptionNumber: 'ORD-2024-003',
      patientName: 'Fatima Hassan',
      patientId: 'P003',
      doctorName: 'Dr. Halima Moussa',
      dateIssued: '2024-01-16',
      status: 'active',
      diagnosis: 'Gastrite',
      medications: [
        {
          medicationId: 'MED005',
          name: 'Oméprazole',
          dosage: '20mg',
          frequency: '1 fois par jour',
          duration: '14 jours',
          instructions: 'Le matin à jeun, 30 min avant le petit-déjeuner'
        }
      ]
    }
  ]);

  const departmentStats = [
    { name: 'Emergency Medicine', percentage: 35, color: '#1e40af', count: 105 },
    { name: 'General Medicine', percentage: 28, color: '#06b6d4', count: 132 },
    { name: 'Internal Medicine', percentage: 20, color: '#a3a3a3', count: 38 },
    { name: 'Other Departments', percentage: 17, color: '#e5e7eb', count: 45 }
  ];

  const appointmentStatsData = [
    { day: 'Monday', appointments: 50, patients: 45 },
    { day: 'Tuesday', appointments: 42, patients: 38 },
    { day: 'Wednesday', appointments: 35, patients: 32 },
    { day: 'Thursday', appointments: 48, patients: 42 },
    { day: 'Friday', appointments: 32, patients: 28 },
    { day: 'Saturday', appointments: 28, patients: 22 }
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekDates = [17, 18, 19, 20, 21, 22];

  // Translation function
  const t = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      french: {
        'dashboard': 'Tableau de bord',
        'patients': 'Patients',
        'appointments': 'Rendez-vous',
        'prescriptions': 'Ordonnances',
        'pharmacy': 'Pharmacie',
        'admin': 'Administration',
        'patient_arrival': 'Arrivée Patient',
        'emergency_print': 'Impression Urgence',
        'week_glance': 'Vue Semaine',
        'reminder_management': 'Gestion Rappels',
        'patient_overview': 'Aperçu des patients',
        'schedule': 'Calendrier',
        'health_reports': 'Rapports médicaux',
        'appointment_stats': 'Statistiques RDV',
        'new_patient': 'Nouveau Patient',
        'new_appointment': 'Nouveau Rendez-vous',
        'patient_management': 'Gestion des Patients',
        'search_manage_add': 'Rechercher, gérer et ajouter de nouveaux patients',
        'add_new_patient': 'Ajouter un Nouveau Patient',
        'all_patients': 'Tous les Patients',
        'all_genders': 'Tous les Sexes',
        'male': 'Homme',
        'female': 'Femme',
        'last_visit': 'Dernière visite',
        'appointment_management': 'Gestion des Rendez-vous',
        'prescription_management': 'Gestion des Ordonnances',
        'pharmacy_management': 'Gestion de la Pharmacie',
        'administration_panel': 'Panneau d\'Administration',
        'prescription_features': 'Les fonctionnalités de gestion des ordonnances seront affichées ici.',
        'pharmacy_features': 'Les fonctionnalités de gestion de la pharmacie seront affichées ici.',
        'admin_features': 'Les fonctionnalités d\'administration seront affichées ici.',
        'today_appointments': 'Rendez-vous d\'aujourd\'hui',
        'filter_by_status': 'Filtrer par statut',
        'all_status': 'Tous les statuts',
        'scheduled': 'Programmé',
        'confirmed': 'Confirmé',
        'completed': 'Terminé',
        'cancelled': 'Annulé',
        'patient_name': 'Nom du patient',
        'doctor': 'Docteur',
        'service': 'Service',
        'time': 'Heure',
        'status': 'Statut',
        'actions': 'Actions',
        'view_details': 'Voir les détails',
        'edit': 'Modifier',
        'cancel': 'Annuler',
        'confirm': 'Confirmer',
        'complete': 'Terminer',
        'search_appointments': 'Rechercher des rendez-vous...',
        'no_appointments': 'Aucun rendez-vous trouvé',
        'loading': 'Chargement...',
        'error': 'Erreur',
        'total_cost': 'Coût total',
        'duration': 'Durée',
        'notes': 'Notes',
        'priority': 'Priorité',
        'normal': 'Normal',
        'high': 'Élevé',
        'urgent': 'Urgent',
        'appointment_type': 'Type de rendez-vous',
        'routine_checkup': 'Contrôle de routine',
        'followup_visit': 'Visite de suivi',
        'emergency': 'Urgence',
        'consultation': 'Consultation',
        'by_age_range': 'par Tranche d\'Âge',
        'last_6_days': 'Derniers 6 Jours',
        'last_week': 'Semaine Dernière',
        'last_month': 'Mois Dernier',
        'child': 'Enfant',
        'adult': 'Adulte',
        'elderly': 'Âgé',
        'by_departments': 'par Départements',
        'overall': 'Global',
        'total_patients': 'Total Patients',
        'blue_member': 'MEMBRE BLEU',
        'valid_till': 'Valide jusqu\'au',
        'this_week': 'Cette Semaine',
        'staff_meeting': 'Réunion Personnel',
        'meeting': 'Réunion',
        'administrative_work': 'Travail Administratif',
        'task': 'Tâche',
        'healthcare_system': 'Système de Gestion de Santé pour le Niger',
        'total_appointments': 'Total Rendez-vous',
        'regular_patients': 'Patients Réguliers',
        'available_medications': 'Médicaments Disponibles',
        'schedules_today': 'horaires aujourd\'hui',
        'today_button': 'Aujourd\'hui',
        'quick_actions': 'Actions rapides',
        'view_details_context': 'Voir les détails',
        'mark_arrived': 'Marquer comme arrivé',
        'mark_completed': 'Marquer comme terminé',
        'mark_cancelled': 'Marquer comme annulé',
        'overdue': 'En retard',
        'service_types': 'Types de service',
        'status_legend': 'États'
      },
      hausa: {
        'dashboard': 'Dashboard',
        'patients': 'Marasa lafiya',
        'appointments': 'Alƙawari',
        'prescriptions': 'Magungunan',
        'pharmacy': 'Kantin magani',
        'admin': 'Gudanarwa',
        'patient_arrival': 'Zuwan mai ciwon',
        'emergency_print': 'Bugu na Gaggawa',
        'week_glance': 'Kallon Mako',
        'reminder_management': 'Sarrafa Tunawa',
        'patient_overview': 'Bayyani marasa lafiya',
        'schedule': 'Jadawalin',
        'health_reports': 'Rahoton lafiya',
        'appointment_stats': 'Ƙididdigar alƙawari',
        'new_patient': 'Mai ciwon sabo',
        'new_appointment': 'Alƙawari sabo',
        'patient_management': 'Sarrafa marasa lafiya',
        'search_manage_add': 'Bincika, sarrafa da ƙara sabbin marasa lafiya',
        'add_new_patient': 'Ƙara mai ciwon sabo',
        'all_patients': 'Dukkan marasa lafiya',
        'all_genders': 'Dukkan jinsi',
        'male': 'Namiji',
        'female': 'Mace',
        'last_visit': 'Ziyara ta ƙarshe',
        'appointment_management': 'Sarrafa alƙawari',
        'prescription_management': 'Sarrafa magungunan',
        'pharmacy_management': 'Sarrafa kantin magani',
        'administration_panel': 'Panel na gudanarwa',
        'prescription_features': 'Abubuwan sarrafa magungunan za a nuna anan.',
        'pharmacy_features': 'Abubuwan sarrafa kantin magani za a nuna anan.',
        'admin_features': 'Abubuwan gudanarwa za a nuna anan.',
        'today_appointments': 'Alƙawarin yau',
        'filter_by_status': 'Tace ta hanyar matsayi',
        'all_status': 'Dukkan matsayi',
        'scheduled': 'An shirya',
        'confirmed': 'An tabbatar',
        'completed': 'An gama',
        'cancelled': 'An soke',
        'patient_name': 'Sunan mai ciwon',
        'doctor': 'Likita',
        'service': 'Sabis',
        'time': 'Lokaci',
        'status': 'Matsayi',
        'actions': 'Ayyuka',
        'view_details': 'Duba cikakkun bayanai',
        'edit': 'Gyara',
        'cancel': 'Soke',
        'confirm': 'Tabbatar',
        'complete': 'Gama',
        'search_appointments': 'Binciki alƙawari...',
        'no_appointments': 'Babu alƙawari da aka samu',
        'loading': 'Ana loda...',
        'error': 'Kuskure',
        'total_cost': 'Jimillar farashi',
        'duration': 'Tsawon lokaci',
        'notes': 'Bayanai',
        'priority': 'Fifiko',
        'normal': 'Na yau da kullun',
        'high': 'Babba',
        'urgent': 'Gaggawa',
        'appointment_type': 'Nau\'in alƙawari',
        'routine_checkup': 'Duba na yau da kullun',
        'followup_visit': 'Ziyara ta biyo baya',
        'emergency': 'Gaggawa',
        'consultation': 'Shawarwari',
        'by_age_range': 'ta shekarun',
        'last_6_days': 'Kwanaki 6 da suka gabata',
        'last_week': 'Makon da ya gabata',
        'last_month': 'Watan da ya gabata',
        'child': 'Yaro',
        'adult': 'Babba',
        'elderly': 'Tsoho',
        'by_departments': 'ta sassan',
        'overall': 'Gabaɗaya',
        'total_patients': 'Jimillar marasa lafiya',
        'blue_member': 'MEMBA BLUE',
        'valid_till': 'Mai aiki har zuwa',
        'this_week': 'Wannan mako',
        'staff_meeting': 'Taron ma\'aikata',
        'meeting': 'Taro',
        'administrative_work': 'Aikin gudanarwa',
        'task': 'Aiki',
        'healthcare_system': 'Tsarin kula da lafiya na Nijar',
        'total_appointments': 'Jimillar alƙawari',
        'regular_patients': 'Marasa lafiya na yau da kullun',
        'available_medications': 'Magungunan da ke akwai',
        'schedules_today': 'jadawalin yau',
        'today_button': 'Yau',
        'quick_actions': 'Ayyuka masu sauri',
        'view_details_context': 'Duba cikakkun bayanai',
        'mark_arrived': 'Yiwa alamar isowa',
        'mark_completed': 'Yiwa alamar kammalawa',
        'mark_cancelled': 'Yiwa alamar sokewa',
        'overdue': 'Makare',
        'service_types': 'Nau\'in sabis',
        'status_legend': 'Matsayi'
      }
    };
    return translations[currentLanguage]?.[key] || key;
  };

  // Navigation function
  const handleViewChange = (view: typeof currentView) => {
    setCurrentView(view);
    // Close any open modals when changing views
    setShowPatientForm(false);
    setShowAppointmentForm(false);
    setShowPrescriptionForm(false);
    setShowMedicationForm(false);
    setShowPatientDetails(false);
    setShowEditPatient(false);
  };

  // Render dashboard view (design1 layout)
  const renderDashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column */}
      <div className="lg:col-span-1 space-y-6">
        {/* Patient Overview Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('patient_overview')}</h3>
              <p className="text-sm text-gray-500">{t('by_age_range')}</p>
            </div>
            <select className="text-sm border rounded-lg px-3 py-1.5 bg-gray-50">
              <option>{t('last_6_days')}</option>
              <option>{t('last_week')}</option>
              <option>{t('last_month')}</option>
            </select>
          </div>

          {/* Age Group Chart */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>{t('child')}</span>
              <span>{t('adult')}</span>
              <span>{t('elderly')}</span>
            </div>
            <div className="flex items-end justify-between h-32 space-x-2">
              {[80, 95, 85, 110, 105, 90].map((height, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-sm"
                    style={{ height: `${height}px` }}
                  ></div>
                  <span className="text-xs text-gray-500 mt-1">{index + 1} Jul</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-medium mt-4">
              <span>105</span>
              <span>132</span>
              <span>38</span>
            </div>
          </div>
        </div>

        {/* Department Overview Donut Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('patient_overview')}</h3>
              <p className="text-sm text-gray-500">{t('by_departments')}</p>
            </div>
            <button className="text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
              </svg>
            </button>
          </div>

          {/* Donut Chart Center */}
          <div className="relative flex justify-center mb-6">
            <div className="relative w-40 h-40">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle cx="80" cy="80" r="60" fill="none" stroke="#e5e7eb" strokeWidth="20"/>
                <circle cx="80" cy="80" r="60" fill="none" stroke="#1e40af" strokeWidth="20"
                        strokeDasharray={`${35 * 3.77} ${100 * 3.77}`} strokeDashoffset="0"/>
                <circle cx="80" cy="80" r="60" fill="none" stroke="#06b6d4" strokeWidth="20"
                        strokeDasharray={`${28 * 3.77} ${100 * 3.77}`}
                        strokeDashoffset={`-${35 * 3.77}`}/>
                <circle cx="80" cy="80" r="60" fill="none" stroke="#a3a3a3" strokeWidth="20"
                        strokeDasharray={`${20 * 3.77} ${100 * 3.77}`}
                        strokeDashoffset={`-${(35 + 28) * 3.77}`}/>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm text-gray-500">{t('overall')}</span>
                <span className="text-3xl font-bold text-gray-900">{patients.length}</span>
                <span className="text-sm text-gray-500">{t('total_patients')}</span>
              </div>
            </div>
          </div>

          {/* Department Legend */}
          <div className="space-y-3">
            {departmentStats.map((dept, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: dept.color }}></div>
                  <span className="text-sm text-gray-700">{dept.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{dept.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Center Column */}
      <div className="lg:col-span-1 space-y-6">
        {/* Hospital Member Card */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm8 2a1 1 0 100 2h2a1 1 0 100-2H11z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold">SahaCare Hospital</h3>
            </div>
          </div>
          <div className="mb-6">
            <p className="text-sm opacity-80 tracking-wider mb-1">{t('blue_member')}</p>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-lg font-semibold">Caren G. Simpson</p>
              <p className="text-sm opacity-80">ID: 301</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-80">{t('valid_till')}</p>
              <p className="text-sm font-medium">12/31</p>
            </div>
          </div>
        </div>

        {/* Health Reports */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">{t('health_reports')}</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            {healthReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{report.filename}</p>
                    <p className="text-xs text-gray-500">{report.size}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Appointment Stats Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">{t('appointment_stats')}</h3>
            <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded">{t('this_week')}</span>
          </div>

          <div className="flex items-end justify-between h-32 space-x-3 mb-4">
            {appointmentStatsData.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center space-y-1">
                <div className="w-full flex flex-col space-y-1">
                  <div
                    className="w-full bg-teal-400 rounded-sm"
                    style={{ height: `${day.appointments}px` }}
                  ></div>
                  <div
                    className="w-full bg-slate-800 rounded-sm"
                    style={{ height: `${day.patients}px` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500">{day.day.slice(0, 3)}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900">{appointments.length}</p>
              <p className="text-xs text-gray-500">{t('total_appointments')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{patients.filter(p => p.lastVisit).length}</p>
              <p className="text-xs text-gray-500">{t('regular_patients')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{medications.length}</p>
              <p className="text-xs text-gray-500">{t('available_medications')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Schedule */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">{t('schedule')}</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
              </svg>
            </button>
          </div>

          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/>
              </svg>
            </button>

            <div className="flex space-x-1">
              {weekDays.map((day, index) => (
                <div key={index} className="text-center">
                  <p className="text-xs text-gray-500 mb-1">{day}</p>
                  <button
                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                      weekDates[index] === selectedDate
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-900 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedDate(weekDates[index])}
                  >
                    {weekDates[index]}
                  </button>
                </div>
              ))}
            </div>

            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
              </svg>
            </button>
          </div>

          {/* Today's Schedule */}
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-4">{appointments.length} {t('schedules_today')}</p>
          </div>

          {/* Appointments List */}
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="flex items-start space-x-3">
                <div className="w-1 h-12 bg-teal-400 rounded-full flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{appointment.patientName}</p>
                  <p className="text-xs text-gray-500">{appointment.type}</p>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">{appointment.time}</span>
              </div>
            ))}

            {/* Staff Meeting */}
            <div className="flex items-start space-x-3">
              <div className="w-1 h-12 bg-purple-400 rounded-full flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{t('staff_meeting')}</p>
                <p className="text-xs text-gray-500">{t('meeting')}</p>
              </div>
              <span className="text-xs text-gray-500 flex-shrink-0">01:00 PM</span>
            </div>

            {/* Administrative Work */}
            <div className="flex items-start space-x-3">
              <div className="w-1 h-12 bg-orange-400 rounded-full flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{t('administrative_work')}</p>
                <p className="text-xs text-gray-500">{t('task')}</p>
              </div>
              <span className="text-xs text-gray-500 flex-shrink-0">03:00 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Menu items with icons
  const menuItems = [
    {
      key: 'dashboard',
      label: t('dashboard'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8z"/>
        </svg>
      )
    },
    {
      key: 'appointments',
      label: t('appointments'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'patients',
      label: t('patients'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'week-glance',
      label: t('week_glance'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'patient-arrival',
      label: t('patient_arrival'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      )
    },
    {
      key: 'emergency-print',
      label: t('emergency_print'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'reminder-management',
      label: t('reminder_management'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
        </svg>
      )
    },
    {
      key: 'prescriptions',
      label: t('prescriptions'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'pharmacy',
      label: t('pharmacy'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
        </svg>
      )
    },
    {
      key: 'admin',
      label: t('admin'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
        </svg>
      )
    }
  ];

  // Render Prescriptions Management view
  const renderPrescriptions = () => {
    const filteredPrescriptions = prescriptions.filter(prescription => {
      const matchesSearch = prescriptionSearch === '' ||
        prescription.patientName.toLowerCase().includes(prescriptionSearch.toLowerCase()) ||
        prescription.prescriptionNumber.toLowerCase().includes(prescriptionSearch.toLowerCase()) ||
        prescription.doctorName.toLowerCase().includes(prescriptionSearch.toLowerCase());

      const matchesStatus = prescriptionStatusFilter === 'all' || prescription.status === prescriptionStatusFilter;

      return matchesSearch && matchesStatus;
    });

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            📋 {currentLanguage === 'french' ? 'Gestion des Ordonnances' : 'Sarrafa Magungunan'}
          </h1>
          <p className="text-gray-600">
            {currentLanguage === 'french' ?
              'Gérez les prescriptions médicales et suivez leur statut' :
              'Sarrafa magungunan likitanci kuma ku bi matsayinsu'
            }
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher ordonnance...' : 'Binciki magani...'}
                value={prescriptionSearch}
                onChange={(e) => setPrescriptionSearch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg"
              />
            </div>

            <select
              value={prescriptionStatusFilter}
              onChange={(e) => setPrescriptionStatusFilter(e.target.value as typeof prescriptionStatusFilter)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg min-w-[150px]"
            >
              <option value="all">{currentLanguage === 'french' ? 'Tous les statuts' : 'Dukan matsayi'}</option>
              <option value="active">{currentLanguage === 'french' ? 'Actives' : 'Masu aiki'}</option>
              <option value="completed">{currentLanguage === 'french' ? 'Terminées' : 'An gama'}</option>
              <option value="cancelled">{currentLanguage === 'french' ? 'Annulées' : 'An soke'}</option>
            </select>

            <button
              onClick={() => setShowPrescriptionForm(true)}
              className="bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900 transition-colors font-medium"
            >
              + {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani'}
            </button>
          </div>
        </div>

        {/* Prescriptions Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPrescriptions.map((prescription) => (
            <div
              key={prescription.id}
              className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedPrescription(prescription);
                setShowPrescriptionDetails(true);
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{prescription.patientName}</h3>
                  <p className="text-sm text-gray-500">#{prescription.prescriptionNumber}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  prescription.status === 'active' ? 'bg-green-100 text-green-800' :
                  prescription.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {prescription.status === 'active' ? (currentLanguage === 'french' ? 'Active' : 'Yana aiki') :
                   prescription.status === 'completed' ? (currentLanguage === 'french' ? 'Terminée' : 'An gama') :
                   (currentLanguage === 'french' ? 'Annulée' : 'An soke')}
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Médecin' : 'Likita'}:</span>
                  <span className="font-medium">{prescription.doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Date' : 'Kwanan wata'}:</span>
                  <span className="font-medium">
                    {new Date(prescription.dateIssued).toLocaleDateString(currentLanguage === 'hausa' ? 'ha' : 'fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Diagnostic' : 'Bincike'}:</span>
                  <span className="font-medium text-right">{prescription.diagnosis}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}:</span>
                  <span className="font-medium">{prescription.medications.length}</span>
                </div>
              </div>

              {/* Medications Preview */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-2">
                  {currentLanguage === 'french' ? 'Médicaments prescrits:' : 'Magungunan da aka rubuta:'}
                </p>
                <div className="space-y-1">
                  {prescription.medications.slice(0, 2).map((med, index) => (
                    <div key={index} className="text-xs text-gray-700">
                      • {med.name} {med.dosage} - {med.frequency}
                    </div>
                  ))}
                  {prescription.medications.length > 2 && (
                    <div className="text-xs text-gray-500">
                      +{prescription.medications.length - 2} {currentLanguage === 'french' ? 'autres' : 'wasu'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPrescriptions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {currentLanguage === 'french' ? 'Aucune ordonnance trouvée' : 'Babu magungunan da aka samu'}
            </h3>
            <p className="text-gray-500">
              {currentLanguage === 'french' ?
                'Aucune ordonnance ne correspond à vos critères de recherche.' :
                'Babu magungunan da ya dace da bukatun binciken ku.'
              }
            </p>
          </div>
        )}
      </div>
    );
  };

  // Render Pharmacy Management view
  const renderPharmacy = () => {
    const filteredMedications = medications.filter(medication => {
      const matchesSearch = medicationSearch === '' ||
        medication.name.toLowerCase().includes(medicationSearch.toLowerCase()) ||
        medication.description?.toLowerCase().includes(medicationSearch.toLowerCase());

      const matchesCategory = medicationCategoryFilter === 'all' || medication.category === medicationCategoryFilter;

      return matchesSearch && matchesCategory;
    });

    const lowStockMedications = medications.filter(med => med.stock < 100);
    const totalValue = medications.reduce((total, med) => total + (med.stock * med.price), 0);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            💊 {currentLanguage === 'french' ? 'Gestion de la Pharmacie' : 'Sarrafa Kantin Magani'}
          </h1>
          <p className="text-gray-600">
            {currentLanguage === 'french' ?
              'Gérez l\'inventaire des médicaments et surveillez les stocks' :
              'Sarrafa kididdigar magunguna kuma ku lura da ajiya'
            }
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="text-2xl font-bold text-gray-900">{medications.length}</div>
            <div className="text-gray-600 text-sm">
              {currentLanguage === 'french' ? 'Total Médicaments' : 'Jimlar Magunguna'}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="text-2xl font-bold text-red-600">{lowStockMedications.length}</div>
            <div className="text-gray-600 text-sm">
              {currentLanguage === 'french' ? 'Stock Faible' : 'Karancin Ajiya'}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="text-2xl font-bold text-gray-900">
              {medications.reduce((total, med) => total + med.stock, 0)}
            </div>
            <div className="text-gray-600 text-sm">
              {currentLanguage === 'french' ? 'Unités en Stock' : 'Raka\'o a Ajiya'}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <div className="text-2xl font-bold text-green-600">
              {totalValue.toLocaleString()} CFA
            </div>
            <div className="text-gray-600 text-sm">
              {currentLanguage === 'french' ? 'Valeur Totale' : 'Jimlar Darajar'}
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher médicament...' : 'Binciki magani...'}
                value={medicationSearch}
                onChange={(e) => setMedicationSearch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg"
              />
            </div>

            <select
              value={medicationCategoryFilter}
              onChange={(e) => setMedicationCategoryFilter(e.target.value as typeof medicationCategoryFilter)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg min-w-[150px]"
            >
              <option value="all">{currentLanguage === 'french' ? 'Toutes catégories' : 'Dukan nau\'i'}</option>
              <option value="antibiotic">{currentLanguage === 'french' ? 'Antibiotiques' : 'Maganin kashe-kashe'}</option>
              <option value="painkiller">{currentLanguage === 'french' ? 'Antalgiques' : 'Maganin zafi'}</option>
              <option value="antihistamine">{currentLanguage === 'french' ? 'Antihistaminiques' : 'Maganin hazo'}</option>
              <option value="antihypertensive">{currentLanguage === 'french' ? 'Antihypertenseurs' : 'Maganin hawan jini'}</option>
              <option value="antidiabetic">{currentLanguage === 'french' ? 'Antidiabétiques' : 'Maganin sukari'}</option>
              <option value="other">{currentLanguage === 'french' ? 'Autres' : 'Wasu'}</option>
            </select>

            <button
              onClick={() => setShowMedicationForm(true)}
              className="bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900 transition-colors font-medium"
            >
              + {currentLanguage === 'french' ? 'Ajouter Médicament' : 'Ƙara Magani'}
            </button>
          </div>
        </div>

        {/* Medications Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMedications.map((medication) => (
            <div
              key={medication.id}
              className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedMedication(medication);
                setShowMedicationDetails(true);
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{medication.name}</h3>
                  <p className="text-sm text-gray-500">{medication.dosage}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  medication.stock < 50 ? 'bg-red-100 text-red-800' :
                  medication.stock < 100 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {medication.stock} {currentLanguage === 'french' ? 'unités' : 'raka\'o'}
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Type' : 'Nau\'i'}:</span>
                  <span className="font-medium capitalize">{medication.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Catégorie' : 'Iri'}:</span>
                  <span className="font-medium capitalize">{medication.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Prix' : 'Farashi'}:</span>
                  <span className="font-medium">{medication.price} CFA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Valeur' : 'Daraja'}:</span>
                  <span className="font-medium">{(medication.stock * medication.price).toLocaleString()} CFA</span>
                </div>
              </div>

              {/* Description */}
              {medication.description && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-600">{medication.description}</p>
                </div>
              )}

              {/* Stock Warning */}
              {medication.stock < 100 && (
                <div className="mt-4 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-800">
                  ⚠️ {currentLanguage === 'french' ? 'Stock faible - Réapprovisionner' : 'Ajiya kaɗan - A sake cika'}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredMedications.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💊</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {currentLanguage === 'french' ? 'Aucun médicament trouvé' : 'Babu maganin da aka samu'}
            </h3>
            <p className="text-gray-500">
              {currentLanguage === 'french' ?
                'Aucun médicament ne correspond à vos critères de recherche.' :
                'Babu maganin da ya dace da bukatun binciken ku.'
              }
            </p>
          </div>
        )}
      </div>
    );
  };

  // Render Administration view
  const renderAdministration = () => {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            ⚙️ {currentLanguage === 'french' ? 'Panneau d\'Administration' : 'Panel na Gudanarwa'}
          </h1>
          <p className="text-gray-600">
            {currentLanguage === 'french' ?
              'Gérez les utilisateurs, paramètres et rapports du système' :
              'Sarrafa masu amfani, saitunan da rahoton tsarin'
            }
          </p>
        </div>

        {/* Section Navigation */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'users', label: currentLanguage === 'french' ? 'Utilisateurs' : 'Masu Amfani', icon: '👥' },
              { key: 'settings', label: currentLanguage === 'french' ? 'Paramètres' : 'Saitunan', icon: '⚙️' },
              { key: 'reports', label: currentLanguage === 'french' ? 'Rapports' : 'Rahotanni', icon: '📊' },
              { key: 'audit', label: currentLanguage === 'french' ? 'Audit' : 'Bincike', icon: '🔍' }
            ].map((section) => (
              <button
                key={section.key}
                onClick={() => setAdminSection(section.key as typeof adminSection)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  adminSection === section.key
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {section.icon} {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section Content */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          {adminSection === 'users' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {currentLanguage === 'french' ? 'Gestion des Utilisateurs' : 'Sarrafa Masu Amfani'}
              </h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: 'Dr. Fatima Issoufou', role: 'Médecin', status: 'active', lastLogin: '2024-01-15' },
                  { name: 'Dr. Aminata Diallo', role: 'Pédiatre', status: 'active', lastLogin: '2024-01-14' },
                  { name: 'Infirmière Marie', role: 'Infirmière', status: 'active', lastLogin: '2024-01-16' },
                  { name: 'Admin Système', role: 'Administrateur', status: 'active', lastLogin: '2024-01-16' }
                ].map((user, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{user.name}</h4>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <p className="text-sm text-gray-600">{user.role}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {currentLanguage === 'french' ? 'Dernière connexion' : 'Shiga na ƙarshe'}: {user.lastLogin}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminSection === 'settings' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {currentLanguage === 'french' ? 'Paramètres du Système' : 'Saitunan Tsarin'}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {currentLanguage === 'french' ? 'Notifications automatiques' : 'Sanarwar atomatik'}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {currentLanguage === 'french' ?
                        'Envoyer des rappels SMS aux patients' :
                        'Aika tunawa SMS ga majiyyata'
                      }
                    </p>
                  </div>
                  <div className="w-12 h-6 bg-green-500 rounded-full relative">
                    <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {currentLanguage === 'french' ? 'Sauvegarde automatique' : 'Ajiyar atomatik'}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {currentLanguage === 'french' ?
                        'Sauvegarde quotidienne des données' :
                        'Ajiyar bayanai na yau da kullun'
                      }
                    </p>
                  </div>
                  <div className="w-12 h-6 bg-green-500 rounded-full relative">
                    <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {adminSection === 'reports' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {currentLanguage === 'french' ? 'Rapports et Statistiques' : 'Rahotanni da Kididdiga'}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {currentLanguage === 'french' ? 'Patients ce mois' : 'Majiyyata wannan wata'}
                  </h4>
                  <div className="text-3xl font-bold text-gray-900">247</div>
                  <p className="text-sm text-green-600">+12% vs mois dernier</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {currentLanguage === 'french' ? 'Revenus ce mois' : 'Kudade wannan wata'}
                  </h4>
                  <div className="text-3xl font-bold text-gray-900">1.2M CFA</div>
                  <p className="text-sm text-green-600">+8% vs mois dernier</p>
                </div>
              </div>
            </div>
          )}

          {adminSection === 'audit' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {currentLanguage === 'french' ? 'Journal d\'Audit' : 'Littafin Bincike'}
              </h3>
              <div className="space-y-3">
                {[
                  { action: 'Connexion utilisateur', user: 'Dr. Fatima Issoufou', time: '15:30', date: '2024-01-16' },
                  { action: 'Création ordonnance', user: 'Dr. Aminata Diallo', time: '14:22', date: '2024-01-16' },
                  { action: 'Modification patient', user: 'Infirmière Marie', time: '13:15', date: '2024-01-16' },
                  { action: 'Sauvegarde système', user: 'Système', time: '12:00', date: '2024-01-16' }
                ].map((log, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">{log.action}</p>
                      <p className="text-sm text-gray-600">{log.user}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900">{log.time}</p>
                      <p className="text-xs text-gray-500">{log.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render Patient Arrival Management view
  const renderPatientArrival = () => {
    // Patient arrival notification functions
    const addNotification = (type: 'success' | 'warning' | 'info', message: string) => {
      const notification = {
        id: Date.now().toString(),
        type,
        message,
        timestamp: new Date()
      };

      setNotifications(prev => [notification, ...prev.slice(0, 3)]);

      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 5000);
    };

    const playNotificationSound = () => {
      if (typeof window !== 'undefined' && window.AudioContext) {
        const audioContext = new AudioContext();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      }
    };

    const triggerVisualFlash = (color: string) => {
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: ${color};
        opacity: 0.4;
        z-index: 9999;
        pointer-events: none;
        animation: fadeInOut 300ms ease-out;
      `;

      if (!document.getElementById('flash-animation')) {
        const style = document.createElement('style');
        style.id = 'flash-animation';
        style.textContent = `
          @keyframes fadeInOut {
            0% { opacity: 0; }
            50% { opacity: 0.4; }
            100% { opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      document.body.appendChild(overlay);
      setTimeout(() => document.body.removeChild(overlay), 300);
    };

    const handleStatusUpdate = (appointmentId: string, newStatus: 'arrived' | 'no_show' | 'in_progress' | 'completed') => {
      // Visual and audio feedback
      if (newStatus === 'arrived') {
        triggerVisualFlash('#10B981');
        playNotificationSound();
        addNotification('success',
          currentLanguage === 'hausa' ?
            `Majiyyaci ya zo` :
            `Patient arrivé`
        );
      } else if (newStatus === 'no_show') {
        triggerVisualFlash('#EF4444');
        addNotification('warning',
          currentLanguage === 'hausa' ?
            `Majiyyaci bai zo ba` :
            `Patient absent`
        );

        // Show undo functionality
        setShowUndoNotification({
          show: true,
          appointmentId,
          originalStatus: 'scheduled',
          countdown: 10
        });

        const countdownTimer = setInterval(() => {
          setShowUndoNotification(prev => {
            if (prev.countdown <= 1) {
              clearInterval(countdownTimer);
              return { show: false, appointmentId: '', originalStatus: '', countdown: 10 };
            }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);

        setTimeout(() => {
          setShowUndoNotification({ show: false, appointmentId: '', originalStatus: '', countdown: 10 });
        }, 10000);
      }

      // Update appointment status using the hook
      updateAppointmentStatus(appointmentId, newStatus);
    };

    const handleUndo = () => {
      if (showUndoNotification.show) {
        updateAppointmentStatus(showUndoNotification.appointmentId, showUndoNotification.originalStatus);
        setShowUndoNotification({ show: false, appointmentId: '', originalStatus: '', countdown: 10 });
        addNotification('info',
          currentLanguage === 'hausa' ? 'An sake dawo da yanayin da ya kasance' : 'Statut précédent restauré'
        );
      }
    };

    // Filter appointments for today that are relevant for arrival tracking
    const todayArrivalAppointments = appointments.filter(appointment => {
      const matchesSearch = arrivalSearch === '' ||
        appointment.patientName.toLowerCase().includes(arrivalSearch.toLowerCase()) ||
        appointment.appointmentNumber.toLowerCase().includes(arrivalSearch.toLowerCase());

      const matchesStatus = arrivalStatusFilter === 'all' ||
        (arrivalStatusFilter === 'scheduled' && appointment.status === 'confirmed') ||
        appointment.status === arrivalStatusFilter;

      return matchesSearch && matchesStatus;
    });

    const stats = {
      total: appointments.length,
      waiting: appointments.filter(apt => apt.status === 'arrived').length,
      arrived: appointments.filter(apt => apt.status === 'arrived').length,
      late: appointments.filter(apt => apt.status === 'late').length,
      completed: appointments.filter(apt => apt.status === 'completed').length
    };

    return (
      <div className="space-y-6">
        {/* Header with Stats */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                🏥 {currentLanguage === 'french' ? 'Gestion Arrivée Patients' : 'Sarrafa Zuwan Majiyyaci'}
              </h1>
              <p className="text-gray-600 mt-1">
                {new Date().toLocaleDateString(currentLanguage === 'hausa' ? 'ha' : 'fr-FR')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{stats.waiting}</div>
              <div className="text-gray-600 text-sm">
                {currentLanguage === 'french' ? 'En Attente' : 'Masu Jira'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{stats.arrived}</div>
              <div className="text-gray-600 text-sm">
                {currentLanguage === 'french' ? 'Arrivés' : 'Sun zo'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{stats.late}</div>
              <div className="text-gray-600 text-sm">
                {currentLanguage === 'french' ? 'En Retard' : 'Masu makara'}
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{stats.completed}</div>
              <div className="text-gray-600 text-sm">
                {currentLanguage === 'french' ? 'Terminés' : 'An gama'}
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder={currentLanguage === 'french' ? 'Rechercher patient...' : 'Binciki majiyyaci...'}
                value={arrivalSearch}
                onChange={(e) => setArrivalSearch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg"
              />
            </div>

            <select
              value={arrivalStatusFilter}
              onChange={(e) => setArrivalStatusFilter(e.target.value as typeof arrivalStatusFilter)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent text-lg min-w-[150px]"
            >
              <option value="all">{currentLanguage === 'french' ? 'Tous' : 'Duka'}</option>
              <option value="scheduled">{currentLanguage === 'french' ? 'Programmés' : 'An shirya'}</option>
              <option value="arrived">{currentLanguage === 'french' ? 'Arrivés' : 'Sun zo'}</option>
              <option value="late">{currentLanguage === 'french' ? 'En retard' : 'Masu makara'}</option>
              <option value="no_show">{currentLanguage === 'french' ? 'Absents' : 'Ba su zo ba'}</option>
            </select>
          </div>
        </div>

        {/* Patient Arrival Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {todayArrivalAppointments.map((appointment, index) => (
            <div
              key={appointment.id}
              className="bg-white rounded-xl shadow-sm border-l-4 border-gray-400 p-6 hover:shadow-md transition-shadow"
            >
              {/* Patient Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {appointment.patientName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{appointment.patientName}</h3>
                    <p className="text-sm text-gray-500">#{appointment.appointmentNumber}</p>
                  </div>
                </div>
                <div className="text-2xl">
                  {appointment.status === 'arrived' ? '✅' :
                   appointment.status === 'no_show' ? '❌' :
                   appointment.status === 'completed' ? '✨' : '📅'}
                </div>
              </div>

              {/* Appointment Details */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Heure' : 'Lokaci'}:</span>
                  <span className="font-medium">{appointment.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Service' : 'Sabis'}:</span>
                  <span className="font-medium">{appointment.serviceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{currentLanguage === 'french' ? 'Médecin' : 'Likita'}:</span>
                  <span className="font-medium">{appointment.doctorName}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mb-4 ${
                appointment.status === 'arrived' ? 'bg-green-100 text-green-800' :
                appointment.status === 'no_show' ? 'bg-red-100 text-red-800' :
                appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {appointment.status === 'arrived' ? (currentLanguage === 'french' ? 'Arrivé' : 'Ya zo') :
                 appointment.status === 'no_show' ? (currentLanguage === 'french' ? 'Absent' : 'Bai zo ba') :
                 appointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                 (currentLanguage === 'french' ? 'Programmé' : 'An shirya')}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {(appointment.status === 'confirmed' || appointment.status === 'scheduled') && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(appointment.id, 'arrived')}
                      className="flex-1 bg-gray-800 text-white py-3 px-4 rounded-lg hover:bg-gray-900 transition-colors duration-200 font-medium text-sm"
                    >
                      ✅ {currentLanguage === 'french' ? 'ARRIVÉ' : 'YA ZO'}
                    </button>

                    <button
                      onClick={() => handleStatusUpdate(appointment.id, 'no_show')}
                      className="flex-1 bg-gray-700 text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium text-sm"
                    >
                      ❌ {currentLanguage === 'french' ? 'ABSENT' : 'BAI ZO BA'}
                    </button>
                  </>
                )}

                {appointment.status === 'arrived' && (
                  <button
                    onClick={() => handleStatusUpdate(appointment.id, 'in_progress')}
                    className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-200 font-medium text-sm"
                  >
                    🏥 {currentLanguage === 'french' ? 'CONSULTATION' : 'DUBAWA'}
                  </button>
                )}

                {appointment.status === 'in_progress' && (
                  <button
                    onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                    className="w-full bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors duration-200 font-medium text-sm"
                  >
                    ✨ {currentLanguage === 'french' ? 'TERMINÉ' : 'AN GAMA'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {todayArrivalAppointments.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {currentLanguage === 'french' ? 'Aucun rendez-vous trouvé' : 'Babu alƙawari da aka samu'}
            </h3>
            <p className="text-gray-500">
              {currentLanguage === 'french' ?
                'Aucun patient ne correspond à vos critères de recherche.' :
                'Babu majiyyaci da ya dace da bukatun binciken ku.'
              }
            </p>
          </div>
        )}

        {/* Undo Notification */}
        {showUndoNotification.show && (
          <div className="fixed bottom-6 right-6 bg-gray-800 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">
                  {currentLanguage === 'french' ? 'Action annulable' : 'Ana iya sokewa'}
                </p>
                <p className="text-xs opacity-90">
                  {currentLanguage === 'french' ?
                    `Annulation dans ${showUndoNotification.countdown}s` :
                    `Soke a ${showUndoNotification.countdown} daƙiƙa`
                  }
                </p>
              </div>
              <button
                onClick={handleUndo}
                className="bg-white text-gray-800 px-3 py-1 rounded font-semibold text-sm hover:bg-gray-100"
              >
                {currentLanguage === 'french' ? 'ANNULER' : 'SOKE'}
              </button>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1 mt-2">
              <div
                className="bg-white h-1 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${((10 - showUndoNotification.countdown) / 10) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Notifications */}
        <div className="fixed top-6 right-6 z-50 space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`max-w-sm p-4 rounded-lg shadow-lg text-white ${
                notification.type === 'success' ? 'bg-gray-700' :
                notification.type === 'warning' ? 'bg-gray-600' : 'bg-gray-800'
              }`}
            >
              <p className="font-medium text-sm">{notification.message}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className={`bg-white shadow-lg border-r border-gray-200 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      }`}>
        {/* Logo and Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9.504 1.132a1 1 0 01.992 0l1.75 1a1 1 0 11-.992 1.736L10 3.152l-1.254.716a1 1 0 11-.992-1.736l1.75-1zM5.618 4.504a1 1 0 01-.372 1.364L5.016 6l.23.132a1 1 0 11-.992 1.736L3 7.723V8a1 1 0 01-2 0V6a.996.996 0 01.52-.878l1.734-.99a1 1 0 011.364.372zm8.764 0a1 1 0 011.364-.372l1.733.99A1.002 1.002 0 0118 6v2a1 1 0 11-2 0v-.277l-1.254.145a1 1 0 11-.992-1.736L14.984 6l-.23-.132a1 1 0 01-.372-1.364zm-7 4a1 1 0 011.364-.372L10 8.848l1.254-.716a1 1 0 11.992 1.736L11 10.723V11a1 1 0 11-2 0v-.277l-1.246-.855a1 1 0 01-.372-1.364zM3 11a1 1 0 011 1v1.276l1.254-.855a1 1 0 111.992 1.736l-1.735.992a.995.995 0 01-1.022 0l-1.735-.992a1 1 0 111.992-1.736L3 13.276V12a1 1 0 011-1zm14 0a1 1 0 011 1v1.276l-.246.141a1 1 0 11-.992-1.736L17 13.276V12a1 1 0 011-1zm-9.618 4.504a1 1 0 01.372-1.364L9 13.276V12a1 1 0 112 0v1.276l1.246.864a1 1 0 11-.992 1.736L10 15.152l-1.254.724a1 1 0 01-1.364-.372z" clipRule="evenodd"/>
                </svg>
              </div>
              {!sidebarCollapsed && (
                <div>
                  <h1 className="text-lg font-bold text-gray-900">SahaCare</h1>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4">
          <div className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleViewChange(item.key as typeof currentView)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  currentView === item.key
                    ? 'bg-teal-100 text-teal-700 border-r-2 border-teal-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <div className={`${currentView === item.key ? 'text-teal-600' : 'text-gray-500'} group-hover:text-gray-700`}>
                  {item.icon}
                </div>
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            ))}
          </div>
        </nav>

        {/* Messages Badge */}
        {!sidebarCollapsed && (
          <div className="px-4 py-2">
            <div className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors">
              <div className="relative">
                <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                </svg>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">1</span>
                </div>
              </div>
              <span>Messages</span>
            </div>
          </div>
        )}

        {/* Upgrade Banner (Only when expanded) */}
        {!sidebarCollapsed && (
          <div className="p-4 mt-auto">
            <div className="bg-slate-800 rounded-lg p-4 text-white">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-6 h-6 bg-white bg-opacity-20 rounded flex items-center justify-center">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732L14.146 12.8l-1.179 4.456a1 1 0 01-1.934 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732L9.854 7.2l1.179-4.456A1 1 0 0112 2z" clipRule="evenodd"/>
                  </svg>
                </div>
                <h4 className="font-semibold text-sm">Unlock New Features</h4>
              </div>
              <p className="text-xs text-gray-300 mb-3">
                & Maximize Your Hospital Management Efficiency
              </p>
              <button className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white text-xs font-medium py-2 px-3 rounded transition-colors">
                Upgrade
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {currentView === 'dashboard' ? t('dashboard') :
                 currentView === 'patients' ? t('patients') :
                 currentView === 'appointments' ? t('appointments') :
                 currentView === 'prescriptions' ? t('prescriptions') :
                 currentView === 'pharmacy' ? t('pharmacy') :
                 currentView === 'patient-arrival' ? t('patient_arrival') :
                 currentView === 'emergency-print' ? t('emergency_print') :
                 currentView === 'week-glance' ? t('week_glance') :
                 currentView === 'reminder-management' ? t('reminder_management') :
                 t('admin')}
              </h2>
              <p className="text-gray-600">{t('healthcare_system')}</p>
            </div>

            <div className="flex items-center space-x-4">
              {/* Language Selector */}
              <select
                value={currentLanguage}
                onChange={(e) => setCurrentLanguage(e.target.value as 'french' | 'hausa')}
                className="text-sm border rounded-lg px-3 py-2 bg-gray-50 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="french">🇫🇷 Français</option>
                <option value="hausa">🇳🇪 Hausa</option>
              </select>

              {/* Notifications */}
              <button className="relative p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
                </svg>
                <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></div>
              </button>

              {/* Settings */}
              <button className="p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
                </svg>
              </button>

              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-white">JD</span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">Dr. John Doe</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>

              {/* Quick Actions */}
              <button
                onClick={() => setShowPatientForm(true)}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                + {t('new_patient')}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">

          {/* Render Content Based on Current View */}
          {currentView === 'dashboard' && renderDashboard()}

          {currentView === 'patient-arrival' && renderPatientArrival()}

          {currentView === 'emergency-print' && (
            <EmergencyPrint
              clinicId="clinic-001"
              selectedDate={currentDate}
              isOfflineMode={false}
              appointments={appointments.map(apt => ({
                id: apt.id,
                patientId: apt.id,
                patientName: apt.patientName,
                phoneNumber: '+22770123456', // Mock phone number
                serviceType: apt.serviceName,
                appointmentDate: new Date(apt.appointmentDate),
                appointmentTime: apt.time,
                status: apt.status as 'pending' | 'confirmed' | 'arrived' | 'completed' | 'cancelled' | 'no_show',
                specialInstructions: apt.notes,
                confirmationNumber: apt.appointmentNumber
              }))}
              currentLanguage={currentLanguage}
              onPrintComplete={(success) => {
                console.log('Print completed:', success);
              }}
            />
          )}

          {currentView === 'week-glance' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {t('week_glance')} - {currentLanguage === 'french' ? 'Aperçu Hebdomadaire' : 'Duban Mako'}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {currentLanguage === 'french'
                          ? 'Gestion des rendez-vous avec navigation par semaine et marquage d\'arrivée'
                          : 'Sarrafa alƙawari tare da kewayawa ta mako da alamar isowa'
                        }
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentDate(new Date())}
                        className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
{t('today_button')}
                      </button>
                      <button
                        onClick={() => setShowAppointmentForm(true)}
                        className="bg-teal-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        + {t('new_appointment')}
                      </button>
                    </div>
                  </div>
                </div>

                {appointmentsLoading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-2">
                      {currentLanguage === 'french' ? 'Chargement des rendez-vous...' : 'Ana ɗaukar alƙawari...'}
                    </p>
                  </div>
                ) : appointmentsError ? (
                  <div className="p-8 text-center">
                    <div className="text-red-600 text-sm">
                      {currentLanguage === 'french' ? 'Erreur de chargement' : 'Kuskuren ɗaukaka'}: {appointmentsError}
                    </div>
                  </div>
                ) : (
                  <AppointmentGrid
                    appointments={hookAppointments}
                    currentLanguage={currentLanguage}
                    selectedDate={currentDate}
                    onDateChange={setCurrentDate}
                    onAppointmentClick={(appointment) => {
                      // Convert hook appointment to display format for modal
                      const displayAppointment = transformAppointmentToDisplay(appointment);
                      setSelectedAppointment(displayAppointment);
                      setShowAppointmentDetails(true);
                    }}
                    onStatusUpdate={async (appointmentId, newStatus) => {
                      try {
                        await updateAppointmentStatus(appointmentId, newStatus);
                        console.log('Status updated successfully');
                      } catch (error) {
                        console.error('Failed to update status:', error);
                      }
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {currentView === 'patients' && (
            <div className="space-y-6">
              {/* Patient Search Header */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{t('patient_management')}</h3>
                    <p className="text-gray-600">{t('search_manage_add')}</p>
                  </div>
                  <button
                    onClick={() => setShowPatientForm(true)}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    + {t('add_new_patient')}
                  </button>
                </div>

                {/* Patient Search Component */}
                <PatientSearch
                  currentLanguage={currentLanguage}
                  allPatients={patients.map(p => ({
                    id: p.id,
                    firstName: p.firstName,
                    lastName: p.lastName,
                    phoneNumber: p.phone,
                    preferredLanguage: p.preferredLanguage,
                    lastVisitDate: p.lastVisit,
                    medicalRecordNumber: p.patientNumber
                  }))}
                  onPatientSelect={(searchPatient) => {
                    // Find the full patient object from our patients array
                    const fullPatient = patients.find(p => p.id === searchPatient.id);
                    if (fullPatient) {
                      setSelectedPatient(fullPatient);
                      setShowPatientDetails(true);
                    }
                  }}
                  onQuickAdd={async (patientData) => {
                    // Create new patient from quick add
                    const newPatient: Patient = {
                      id: Math.random().toString(36).substr(2, 9),
                      patientNumber: `PAT${Date.now().toString().slice(-6)}`,
                      firstName: patientData.firstName || '',
                      lastName: patientData.lastName || '',
                      dateOfBirth: '1990-01-01', // Default, will be updated
                      gender: 'M', // Default, will be updated
                      phone: patientData.phoneNumber || '',
                      emergencyContact: '',
                      address: '',
                      preferredLanguage: patientData.preferredLanguage || currentLanguage,
                      department: 'General Medicine'
                    };

                    setPatients(prev => [...prev, newPatient]);
                    setSelectedPatient(newPatient);
                    setShowPatientDetails(true);

                    // Return the PatientSearch-compatible format
                    return {
                      id: newPatient.id,
                      firstName: newPatient.firstName,
                      lastName: newPatient.lastName,
                      phoneNumber: newPatient.phone,
                      preferredLanguage: newPatient.preferredLanguage,
                      lastVisitDate: newPatient.lastVisit,
                      medicalRecordNumber: newPatient.patientNumber
                    };
                  }}
                  className="w-full"
                />
              </div>

              {/* Patient Grid */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">{t('all_patients')}</h4>
                  <div className="flex space-x-2">
                    <select
                      value={genderFilter}
                      onChange={(e) => setGenderFilter(e.target.value as 'all' | 'M' | 'F')}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                      <option value="all">{t('all_genders')}</option>
                      <option value="M">{t('male')}</option>
                      <option value="F">{t('female')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {patients
                    .filter(patient => genderFilter === 'all' || patient.gender === genderFilter)
                    .filter(patient =>
                      patientSearch === '' ||
                      patient.firstName.toLowerCase().includes(patientSearch.toLowerCase()) ||
                      patient.lastName.toLowerCase().includes(patientSearch.toLowerCase()) ||
                      patient.phone.includes(patientSearch) ||
                      patient.patientNumber.toLowerCase().includes(patientSearch.toLowerCase())
                    )
                    .map((patient) => (
                      <div
                        key={patient.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => {
                          setSelectedPatient(patient);
                          setShowPatientDetails(true);
                        }}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-medium text-gray-900">
                              {patient.firstName} {patient.lastName}
                            </h5>
                            <p className="text-sm text-gray-600">{patient.patientNumber}</p>
                          </div>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            patient.gender === 'M' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
                          }`}>
                            {patient.gender === 'M' ? t('male') : t('female')}
                          </span>
                        </div>

                        <div className="space-y-1 text-sm text-gray-600">
                          <p>📞 {patient.phone}</p>
                          <p>🏥 {patient.department}</p>
                          <p>🗣️ {patient.preferredLanguage === 'french' ? 'Français' : 'Hausa'}</p>
                          {patient.lastVisit && (
                            <p>📅 {t('last_visit')}: {new Date(patient.lastVisit).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {currentView === 'appointments' && (
            <div className="space-y-6">
              {/* Appointments Header */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{t('appointment_management')}</h3>
                    <p className="text-gray-600">{t('today_appointments')}</p>
                  </div>
                  <button
                    onClick={() => setShowAppointmentForm(true)}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    + {t('new_appointment')}
                  </button>
                </div>

                {/* Filters and Search */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder={t('search_appointments')}
                      value={appointmentSearch}
                      onChange={(e) => setAppointmentSearch(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="all">{t('all_status')}</option>
                    <option value="scheduled">{t('scheduled')}</option>
                    <option value="confirmed">{t('confirmed')}</option>
                    <option value="completed">{t('completed')}</option>
                    <option value="cancelled">{t('cancelled')}</option>
                  </select>
                </div>
              </div>

              {/* Appointments Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredAppointments.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t('confirmed')}</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredAppointments.filter(a => a.status === 'confirmed').length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t('scheduled')}</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredAppointments.filter(a => a.status === 'scheduled').length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t('completed')}</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredAppointments.filter(a => a.status === 'completed').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointments List */}
              <div className="bg-white rounded-xl shadow-sm border">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900">{t('today_appointments')}</h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('patient_name')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('doctor')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('service')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('time')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('status')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAppointments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center">
                              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 6v6m0-6h.01" />
                              </svg>
                              <h3 className="text-lg font-medium text-gray-900 mb-1">{t('no_appointments')}</h3>
                              <p className="text-gray-500">Aucun rendez-vous trouvé pour aujourd'hui</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredAppointments.map((appointment) => (
                          <tr key={appointment.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-medium text-teal-600">
                                    {appointment.patientName.split(' ').map(n => n[0]).join('')}
                                  </span>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{appointment.patientName}</div>
                                  <div className="text-sm text-gray-500">#{appointment.appointmentNumber}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">Dr. {appointment.doctorName}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{appointment.serviceName}</div>
                              <div className="text-sm text-gray-500">{appointment.duration} min</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{appointment.time}</div>
                              <div className="text-sm text-gray-500">{new Date(appointment.appointmentDate).toLocaleDateString('fr-FR')}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                                appointment.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {t(appointment.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                {appointment.status === 'scheduled' && (
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                                    className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
                                  >
                                    {t('confirm')}
                                  </button>
                                )}
                                {appointment.status === 'confirmed' && (
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                                    className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
                                  >
                                    {t('complete')}
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setSelectedAppointment(appointment);
                                    setShowAppointmentDetails(true);
                                  }}
                                  className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                  {t('view_details')}
                                </button>
                                {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                                    className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                                  >
                                    {t('cancel')}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'reminder-management' && (
            <ReminderManagement
              currentLanguage={currentLanguage}
              clinicId="clinic-001"
              onConfigUpdate={(config) => {
                console.log('Reminder config updated:', config);
              }}
            />
          )}

          {currentView === 'prescriptions' && renderPrescriptions()}

          {currentView === 'pharmacy' && renderPharmacy()}

          {currentView === 'admin' && renderAdministration()}
        </main>
      </div>

      {/* Appointment Details Modal */}
      {showAppointmentDetails && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Détails du Rendez-vous #{selectedAppointment.appointmentNumber}
                </h3>
                <button
                  onClick={() => setShowAppointmentDetails(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Patient</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.patientName}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Médecin</label>
                    <p className="mt-1 text-sm text-gray-900">Dr. {selectedAppointment.doctorName}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Service</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.serviceName}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.type}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {new Date(selectedAppointment.appointmentDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Heure</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.time}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Durée</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.duration} minutes</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Statut</label>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      selectedAppointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      selectedAppointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      selectedAppointment.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {t(selectedAppointment.status)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Coût Total</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedAppointment.totalCost.toLocaleString()} CFA</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Priorité</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    selectedAppointment.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                    selectedAppointment.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {t(selectedAppointment.priority)}
                  </span>
                </div>

                {selectedAppointment.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedAppointment.notes}</p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-between">
                <div className="flex space-x-3">
                  {selectedAppointment.status === 'scheduled' && (
                    <button
                      onClick={() => {
                        updateAppointmentStatus(selectedAppointment.id, 'confirmed');
                        setShowAppointmentDetails(false);
                      }}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                      {t('confirm')}
                    </button>
                  )}
                  {selectedAppointment.status === 'confirmed' && (
                    <button
                      onClick={() => {
                        updateAppointmentStatus(selectedAppointment.id, 'completed');
                        setShowAppointmentDetails(false);
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      {t('complete')}
                    </button>
                  )}
                  {selectedAppointment.status !== 'completed' && selectedAppointment.status !== 'cancelled' && (
                    <button
                      onClick={() => {
                        updateAppointmentStatus(selectedAppointment.id, 'cancelled');
                        setShowAppointmentDetails(false);
                      }}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      {t('cancel')}
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setShowAppointmentDetails(false)}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Appointment Form Modal */}
      {showAppointmentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  {t('new_appointment')}
                </h3>
                <button
                  onClick={() => setShowAppointmentForm(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Patient</label>
                    <select className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                      <option value="">Sélectionner un patient</option>
                      {patients.map(patient => (
                        <option key={patient.id} value={patient.id}>
                          {patient.firstName} {patient.lastName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Service</label>
                    <select className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                      <option value="">Sélectionner un service</option>
                      <option value="general">Médecine Générale</option>
                      <option value="pediatric">Pédiatrie</option>
                      <option value="antenatal">Soins Prénatals</option>
                      <option value="emergency">Urgence</option>
                      <option value="follow-up">Suivi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <input
                      type="date"
                      className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Heure</label>
                    <input
                      type="time"
                      className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Durée (minutes)</label>
                    <select className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                      <option value="30">30 minutes</option>
                      <option value="45">45 minutes</option>
                      <option value="60">60 minutes</option>
                      <option value="90">90 minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Priorité</label>
                    <select className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                      <option value="normal">Normal</option>
                      <option value="high">Élevé</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Notes</label>
                  <textarea
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Notes supplémentaires..."
                  ></textarea>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAppointmentForm(false)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
                  >
                    Créer le Rendez-vous
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Design1FunctionalApp;