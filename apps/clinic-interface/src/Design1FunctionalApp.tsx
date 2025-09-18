import React, { useState, useEffect } from 'react';

// Import components from the existing app
import SimplePatientArrival from './components/SimplePatientArrival';
import RobustPatientArrival from './components/RobustPatientArrival';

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

interface Appointment {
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

const Design1FunctionalApp: React.FC = () => {
  // View management
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin' | 'patient-arrival'>('dashboard');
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

  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: '1',
      appointmentNumber: 'APT240001',
      patientName: 'Rupert Twinny',
      doctorName: 'Dr. Amara',
      serviceName: 'Routine Check-Up',
      appointmentDate: '2024-12-20',
      time: '09:00 AM',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 15000,
      duration: 30,
      type: 'Routine Check-Up'
    },
    {
      id: '2',
      appointmentNumber: 'APT240002',
      patientName: 'Ruth Herdinger',
      doctorName: 'Dr. Moussa',
      serviceName: 'Follow-Up Visit',
      appointmentDate: '2024-12-20',
      time: '10:00 AM',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 12000,
      duration: 20,
      type: 'Follow-Up Visit'
    },
    {
      id: '3',
      appointmentNumber: 'APT240003',
      patientName: 'Caren G. Simpson',
      doctorName: 'Dr. Fatima',
      serviceName: 'Routine Check-Up',
      appointmentDate: '2024-12-20',
      time: '11:00 AM',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 15000,
      duration: 30,
      type: 'Routine Check-Up'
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
    { id: 'MED003', name: 'Salbutamol', dosage: '100mcg', type: 'inhaler', category: 'other', stock: 50, price: 2500, description: 'Bronchodilatateur pour l\'asthme' }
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
        'patient_overview': 'Aperçu des patients',
        'schedule': 'Calendrier',
        'health_reports': 'Rapports médicaux',
        'appointment_stats': 'Statistiques RDV'
      },
      hausa: {
        'dashboard': 'Dashboard',
        'patients': 'Marasa lafiya',
        'appointments': 'Alƙawari',
        'prescriptions': 'Magungunan',
        'pharmacy': 'Kantin magani',
        'admin': 'Gudanarwa',
        'patient_arrival': 'Zuwan mai ciwon',
        'patient_overview': 'Bayyani marasa lafiya',
        'schedule': 'Jadawalin',
        'health_reports': 'Rahoton lafiya',
        'appointment_stats': 'Ƙididdigar alƙawari'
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
              <p className="text-sm text-gray-500">by Age Range</p>
            </div>
            <select className="text-sm border rounded-lg px-3 py-1.5 bg-gray-50">
              <option>Last 6 Days</option>
              <option>Last Week</option>
              <option>Last Month</option>
            </select>
          </div>

          {/* Age Group Chart */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Child</span>
              <span>Adult</span>
              <span>Elderly</span>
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
              <p className="text-sm text-gray-500">by Departments</p>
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
                <span className="text-sm text-gray-500">Overall</span>
                <span className="text-3xl font-bold text-gray-900">{patients.length}</span>
                <span className="text-sm text-gray-500">Total Patients</span>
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
            <p className="text-sm opacity-80 tracking-wider mb-1">BLUE MEMBER</p>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-lg font-semibold">Caren G. Simpson</p>
              <p className="text-sm opacity-80">ID: 301</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-80">Valid till</p>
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
            <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded">This Week</span>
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
              <p className="text-xs text-gray-500">Total Appointments</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{patients.filter(p => p.lastVisit).length}</p>
              <p className="text-xs text-gray-500">Regular Patients</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{medications.length}</p>
              <p className="text-xs text-gray-500">Available Medications</p>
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
            <p className="text-sm text-gray-500 mb-4">{appointments.length} schedules today</p>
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
                <p className="text-sm font-medium text-gray-900">Staff Meeting</p>
                <p className="text-xs text-gray-500">Meeting</p>
              </div>
              <span className="text-xs text-gray-500 flex-shrink-0">01:00 PM</span>
            </div>

            {/* Administrative Work */}
            <div className="flex items-start space-x-3">
              <div className="w-1 h-12 bg-orange-400 rounded-full flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">Administrative Work</p>
                <p className="text-xs text-gray-500">Task</p>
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
      key: 'patient-arrival',
      label: t('patient_arrival'),
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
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
                 t('admin')}
              </h2>
              <p className="text-gray-600">Healthcare Management System for Niger</p>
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
                + New Patient
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">

          {/* Render Content Based on Current View */}
          {currentView === 'dashboard' && renderDashboard()}

          {currentView === 'patient-arrival' && (
            <div className="space-y-6">
              <SimplePatientArrival />
              <RobustPatientArrival />
            </div>
          )}

          {currentView === 'patients' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Management</h3>
              <p className="text-gray-600">Patient management features will be displayed here.</p>
            </div>
          )}

          {currentView === 'appointments' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Management</h3>
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div key={appointment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">{appointment.patientName}</h4>
                        <p className="text-sm text-gray-600">Dr. {appointment.doctorName}</p>
                        <p className="text-sm text-gray-500">{appointment.serviceName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                          appointment.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {appointment.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(currentView === 'prescriptions' || currentView === 'pharmacy' || currentView === 'admin') && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {currentView === 'prescriptions' ? 'Prescription Management' :
                 currentView === 'pharmacy' ? 'Pharmacy Management' :
                 'Administration Panel'}
              </h3>
              <p className="text-gray-600">
                {currentView === 'prescriptions' ? 'Prescription management features will be displayed here.' :
                 currentView === 'pharmacy' ? 'Pharmacy management features will be displayed here.' :
                 'Administration features will be displayed here.'}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Design1FunctionalApp;