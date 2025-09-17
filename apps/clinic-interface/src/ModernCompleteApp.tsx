import React, { useState, useEffect } from 'react';
import { 
  CalendarIcon as CalendarIconHero, 
  UsersIcon as Users, 
  DocumentTextIcon as FileText, 
  Cog6ToothIcon as Settings, 
  BellIcon as Bell, 
  MagnifyingGlassIcon as Search, 
  PlusIcon as Plus, 
  ChevronRightIcon as ChevronRight,
  XMarkIcon as X,
  PencilIcon as Pencil,
  TrashIcon as Trash,
  PrinterIcon as Printer,
  ClipboardDocumentIcon as Prescription,
  BeakerIcon as Pharmacy,
  ShieldCheckIcon as Admin,
  EyeIcon as Eye
} from '@heroicons/react/24/outline';

// Import modern design system
import { 
  Card, 
  Button, 
  Input, 
  Badge, 
  Modal,
  Select,
  Container, 
  Grid, 
  Flex, 
  H1, 
  H2, 
  H3, 
  Body, 
  BodySmall,
  Caption,
  AppointmentCard,
  StatsCard
} from './components/modern';

// Direct import of Calendar to avoid naming conflicts
import ModernCalendar from './components/modern/Calendar';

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

interface Prescription {
  id: string;
  patient: string;
  doctor: string;
  date: string;
  medications: string[];
  status: 'pending' | 'dispensed';
}

interface Medication {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  expiryDate: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'appointment' | 'reminder' | 'meeting';
  status?: 'confirmed' | 'pending' | 'completed';
}

const ModernCompleteApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Form state
  const [newPatient, setNewPatient] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    emergencyContact: '',
    address: '',
    preferredLanguage: '',
    medicalHistory: '',
    allergies: ''
  });

  // Sample data
  const todaysAppointments: Appointment[] = [
    { 
      id: '1', 
      appointmentNumber: 'APT-001',
      patientName: 'Amina Moussa', 
      doctorName: 'Dr. Hassan Ali',
      appointmentDate: '2025-09-05 09:00',
      serviceName: 'Consultation générale', 
      status: 'confirmed',
      priority: 'normal',
      totalCost: 15000,
      duration: 30
    },
    { 
      id: '2', 
      appointmentNumber: 'APT-002',
      patientName: 'Ibrahim Sani', 
      doctorName: 'Dr. Fatima Omar',
      appointmentDate: '2025-09-05 09:30',
      serviceName: 'Pédiatrie', 
      status: 'scheduled',
      priority: 'high',
      totalCost: 20000,
      duration: 45
    },
    { 
      id: '3', 
      appointmentNumber: 'APT-003',
      patientName: 'Fatima Ali', 
      doctorName: 'Dr. Mamadou Diallo',
      appointmentDate: '2025-09-05 10:00',
      serviceName: 'Anténatal', 
      status: 'confirmed',
      priority: 'normal',
      totalCost: 12000,
      duration: 30
    }
  ];

  const patients: Patient[] = [
    { 
      id: '1', 
      patientNumber: 'PAT-001',
      firstName: 'Amina', 
      lastName: 'Moussa',
      dateOfBirth: '1985-03-15',
      gender: 'F',
      phone: '+227 90 12 34 56', 
      emergencyContact: '+227 91 23 45 67',
      address: 'Quartier Plateau, Niamey',
      preferredLanguage: 'hausa', 
      lastVisit: '2025-09-03',
      medicalHistory: 'Hypertension',
      allergies: 'Pénicilline'
    },
    { 
      id: '2', 
      patientNumber: 'PAT-002',
      firstName: 'Ibrahim', 
      lastName: 'Sani',
      dateOfBirth: '2018-07-22',
      gender: 'M',
      phone: '+227 91 23 45 67', 
      emergencyContact: '+227 92 34 56 78',
      address: 'Quartier Kalley, Niamey',
      preferredLanguage: 'french', 
      lastVisit: '2025-09-01'
    },
    { 
      id: '3', 
      patientNumber: 'PAT-003',
      firstName: 'Fatima', 
      lastName: 'Ali',
      dateOfBirth: '1992-11-08',
      gender: 'F',
      phone: '+227 92 34 56 78', 
      emergencyContact: '+227 93 45 67 89',
      address: 'Quartier Terminus, Niamey',
      preferredLanguage: 'hausa', 
      lastVisit: '2025-08-28',
      medicalHistory: 'Grossesse - 2ème trimestre'
    }
  ];

  const prescriptions: Prescription[] = [
    {
      id: 'PRE240001',
      patient: 'Amina Moussa',
      doctor: 'Dr. Hassan Ali',
      date: '2025-09-05 14:30',
      medications: ['Paracétamol 500mg', 'Amoxicilline 250mg'],
      status: 'pending'
    },
    {
      id: 'PRE240002',
      patient: 'Ibrahim Sani',
      doctor: 'Dr. Fatima Omar',
      date: '2025-09-05 11:15',
      medications: ['Salbutamol inhalateur', 'Prednisolone 5mg'],
      status: 'dispensed'
    }
  ];

  const medications: Medication[] = [
    {
      id: 'MED001',
      name: 'Paracétamol 500mg',
      category: 'Analgésique',
      stock: 250,
      price: 500,
      supplier: 'Pharma Niger',
      expiryDate: '2026-06-15'
    },
    {
      id: 'MED002',
      name: 'Amoxicilline 250mg',
      category: 'Antibiotique',
      stock: 180,
      price: 1200,
      supplier: 'MedWest',
      expiryDate: '2025-12-30'
    }
  ];

  const calendarEvents: CalendarEvent[] = [
    {
      id: 'evt-1',
      title: 'Amina Moussa',
      date: '2025-09-05',
      time: '09:00',
      type: 'appointment',
      status: 'confirmed'
    },
    {
      id: 'evt-2',
      title: 'Ibrahim Sani',
      date: '2025-09-05',
      time: '09:30',
      type: 'appointment',
      status: 'pending'
    },
    {
      id: 'evt-3',
      title: 'Fatima Ali',
      date: '2025-09-05',
      time: '10:00',
      type: 'appointment',
      status: 'confirmed'
    },
    {
      id: 'evt-4',
      title: 'Réunion équipe',
      date: '2025-09-06',
      time: '14:00',
      type: 'meeting'
    },
    {
      id: 'evt-5',
      title: 'Rappel vaccinations',
      date: '2025-09-07',
      time: '08:00',
      type: 'reminder'
    },
    {
      id: 'evt-6',
      title: 'Moussa Garba',
      date: '2025-09-08',
      time: '11:00',
      type: 'appointment',
      status: 'pending'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success" size="sm">Confirmé</Badge>;
      case 'scheduled':
        return <Badge variant="warning" size="sm">Programmé</Badge>;
      case 'completed':
        return <Badge variant="default" size="sm">Terminé</Badge>;
      case 'cancelled':
        return <Badge variant="error" size="sm">Annulé</Badge>;
      case 'pending':
        return <Badge variant="warning" size="sm">En attente</Badge>;
      case 'dispensed':
        return <Badge variant="success" size="sm">Délivré</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="error" size="sm">Urgent</Badge>;
      case 'high':
        return <Badge variant="warning" size="sm">Prioritaire</Badge>;
      case 'normal':
        return <Badge variant="default" size="sm">Normal</Badge>;
      default:
        return <Badge variant="default" size="sm">{priority}</Badge>;
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <Grid cols={4} gap="lg">
        <StatsCard 
          value={todaysAppointments.length.toString()} 
          label="Rendez-vous aujourd'hui" 
          color="sky"
          trend="up"
          trendValue="+12%"
          icon={<ModernCalendarIconHero className="w-6 h-6" />}
        />
        <StatsCard 
          value={todaysAppointments.filter(a => a.status === 'confirmed').length.toString()} 
          label="Patients confirmés" 
          color="emerald"
          trend="up"
          trendValue="+5%"
          icon={<Users className="w-6 h-6" />}
        />
        <StatsCard 
          value={prescriptions.filter(p => p.status === 'pending').length.toString()} 
          label="Prescriptions en attente" 
          color="amber"
          trend="neutral"
          trendValue="0%"
          icon={<Prescription className="w-6 h-6" />}
        />
        <StatsCard 
          value={patients.length.toString()} 
          label="Patients total" 
          color="slate"
          trend="up"
          trendValue="+8%"
          icon={<FileText className="w-6 h-6" />}
        />
      </Grid>

      {/* Today's Schedule */}
      <div className="space-y-6">
        <Flex justify="between" align="center">
          <H2>Planning d'aujourd'hui</H2>
          <Button size="sm" onClick={() => setShowAppointmentForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nouveau rendez-vous
          </Button>
        </Flex>

        <div className="space-y-4">
          {todaysAppointments.map((appointment) => (
            <Card key={appointment.id} hover padding="md">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-mono text-slate-600 min-w-[4rem]">
                    {appointment.appointmentDate.split(' ')[1]}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{appointment.patientName}</div>
                    <div className="text-sm text-slate-600">{appointment.serviceName}</div>
                    <div className="text-sm text-slate-500">Dr. {appointment.doctorName}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getPriorityBadge(appointment.priority)}
                  {getStatusBadge(appointment.status)}
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-6">
        <H2>Actions rapides</H2>
        <Grid cols={3} gap="md">
          <Card hover padding="md" className="cursor-pointer" onClick={() => setShowPatientForm(true)}>
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center mx-auto">
                <Plus className="w-6 h-6 text-sky-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Nouveau patient</div>
                <BodySmall className="text-slate-600">Enregistrer un nouveau patient</BodySmall>
              </div>
            </div>
          </Card>
          <Card hover padding="md" className="cursor-pointer">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto">
                <Printer className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Imprimer planning</div>
                <BodySmall className="text-slate-600">Planning du jour</BodySmall>
              </div>
            </div>
          </Card>
          <Card hover padding="md" className="cursor-pointer">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mx-auto">
                <Bell className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900">Rappels SMS</div>
                <BodySmall className="text-slate-600">Envoyer rappels patients</BodySmall>
              </div>
            </div>
          </Card>
        </Grid>
      </div>

      {/* Calendar Section */}
      <div className="space-y-6">
        <Flex justify="between" align="center">
          <H2>Vue calendrier</H2>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setShowCalendar(!showCalendar)}
          >
            {showCalendar ? 'Masquer calendrier' : 'Afficher calendrier'}
          </Button>
        </Flex>

        {showCalendar && (
          <ModernCalendar
            events={calendarEvents}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            onEventClick={(event) => {
              console.log('Event clicked:', event);
              // Handle event click - could open appointment details
            }}
          />
        )}
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion des patients</H2>
        <Button onClick={() => setShowPatientForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nouveau patient
        </Button>
      </Flex>

      <Card>
        <div className="space-y-4">
          <Input 
            placeholder="Rechercher un patient (nom, téléphone, numéro patient...)" 
            value={patientSearch}
            onChange={setPatientSearch}
            className="max-w-md"
          />
          
          <div className="space-y-2">
            {patients
              .filter(p => 
                patientSearch === '' || 
                `${p.firstName} ${p.lastName}`.toLowerCase().includes(patientSearch.toLowerCase()) ||
                p.phone.includes(patientSearch) ||
                p.patientNumber.toLowerCase().includes(patientSearch.toLowerCase())
              )
              .map((patient) => (
              <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                    <span className="text-sky-600 font-semibold">
                      {patient.firstName[0]}{patient.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{patient.firstName} {patient.lastName}</div>
                    <div className="text-sm text-slate-600">{patient.patientNumber} • {patient.phone}</div>
                    <div className="text-sm text-slate-500">
                      Âge: {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} ans • 
                      Sexe: {patient.gender === 'M' ? 'Homme' : 'Femme'} • 
                      {patient.lastVisit && `Dernière visite: ${new Date(patient.lastVisit).toLocaleDateString('fr-FR')}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge variant="info" size="sm">
                    {patient.preferredLanguage === 'hausa' ? 'Hausa' : 'Français'}
                  </Badge>
                  {patient.allergies && (
                    <Badge variant="error" size="sm">Allergies</Badge>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setSelectedPatient(patient)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion des rendez-vous</H2>
        <Button onClick={() => setShowAppointmentForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Programmer rendez-vous
        </Button>
      </Flex>

      <Card>
        <div className="space-y-6">
          <div className="flex space-x-4">
            <Button variant="secondary" size="sm">Aujourd'hui</Button>
            <Button variant="ghost" size="sm">Cette semaine</Button>
            <Button variant="ghost" size="sm">Ce mois</Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowCalendar(!showCalendar)}
            >
              <ModernCalendarIconHero className="w-4 h-4 mr-2" />
              {showCalendar ? 'Vue liste' : 'Vue calendrier'}
            </Button>
          </div>

          {showCalendar && (
            <ModernCalendar
              events={calendarEvents}
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              onEventClick={(event) => {
                console.log('Event clicked:', event);
              }}
            />
          )}
          
          <div className="space-y-2">
            {todaysAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-mono text-slate-600 min-w-[4rem]">
                    {appointment.appointmentDate.split(' ')[1]}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{appointment.patientName}</div>
                    <div className="text-sm text-slate-600">{appointment.serviceName}</div>
                    <div className="text-sm text-slate-500">
                      {appointment.appointmentNumber} • Dr. {appointment.doctorName} • {appointment.totalCost.toLocaleString()} CFA
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getPriorityBadge(appointment.priority)}
                  {getStatusBadge(appointment.status)}
                  <Button variant="ghost" size="sm">
                    Modifier
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderPrescriptions = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion des prescriptions</H2>
        <Button onClick={() => setShowPrescriptionForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle prescription
        </Button>
      </Flex>

      <Card>
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <div key={prescription.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Prescription className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="font-medium text-slate-900">{prescription.patient}</div>
                  <div className="text-sm text-slate-600">{prescription.id} • {prescription.doctor}</div>
                  <div className="text-sm text-slate-500">
                    {prescription.medications.join(', ')}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {getStatusBadge(prescription.status)}
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Printer className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const renderPharmacy = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion de la pharmacie</H2>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nouveau médicament
        </Button>
      </Flex>

      <Grid cols={4} gap="lg">
        <StatsCard 
          value={medications.length.toString()} 
          label="Médicaments en stock" 
          color="emerald"
          icon={<Pharmacy className="w-6 h-6" />}
        />
        <StatsCard 
          value={medications.filter(m => m.stock < 50).length.toString()} 
          label="Stock faible" 
          color="amber"
          icon={<Bell className="w-6 h-6" />}
        />
        <StatsCard 
          value="2" 
          label="Bientôt expirés" 
          color="red"
          icon={<ModernCalendarIconHero className="w-6 h-6" />}
        />
        <StatsCard 
          value={medications.reduce((sum, m) => sum + (m.stock * m.price), 0).toLocaleString()} 
          label="Valeur stock (CFA)" 
          color="sky"
          icon={<FileText className="w-6 h-6" />}
        />
      </Grid>

      <Card>
        <div className="space-y-4">
          <Input 
            placeholder="Rechercher un médicament..." 
            className="max-w-md"
          />
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Médicament</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Catégorie</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Stock</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Prix (CFA)</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Expiration</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {medications.map((medication) => (
                  <tr key={medication.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{medication.name}</td>
                    <td className="py-3 px-4 text-slate-600">{medication.category}</td>
                    <td className="py-3 px-4">
                      <Badge variant={medication.stock < 50 ? 'error' : 'success'} size="sm">
                        {medication.stock}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{medication.price.toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {new Date(medication.expiryDate).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderAdmin = () => (
    <div className="space-y-6">
      <H2>Administration système</H2>

      <Grid cols={3} gap="lg">
        <Card hover padding="md" className="cursor-pointer">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-slate-900">Gestion utilisateurs</div>
              <BodySmall className="text-slate-600">Gérer les comptes du personnel</BodySmall>
            </div>
          </div>
        </Card>

        <Card hover padding="md" className="cursor-pointer">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Settings className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="font-medium text-slate-900">Configuration</div>
              <BodySmall className="text-slate-600">Paramètres de la clinique</BodySmall>
            </div>
          </div>
        </Card>

        <Card hover padding="md" className="cursor-pointer">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="font-medium text-slate-900">Rapports</div>
              <BodySmall className="text-slate-600">Statistiques et analyses</BodySmall>
            </div>
          </div>
        </Card>
      </Grid>

      <Card>
        <div className="space-y-4">
          <H3>Informations système</H3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <BodySmall className="text-slate-600">Version de l'application:</BodySmall>
              <Badge variant="info" size="sm">v2.0.0</Badge>
            </div>
            <div className="flex justify-between">
              <BodySmall className="text-slate-600">Dernière sauvegarde:</BodySmall>
              <BodySmall>Aujourd'hui, 08:30</BodySmall>
            </div>
            <div className="flex justify-between">
              <BodySmall className="text-slate-600">Utilisateurs connectés:</BodySmall>
              <Badge variant="success" size="sm">3 actifs</Badge>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  // Patient Form Modal
  const PatientFormModal = () => (
    <Modal 
      isOpen={showPatientForm} 
      onClose={() => setShowPatientForm(false)}
      title="Nouveau patient"
      size="lg"
    >
      <div className="space-y-6">
        <Grid cols={2} gap="md">
          <Input
            label="Prénom"
            value={newPatient.firstName}
            onChange={(value) => setNewPatient({...newPatient, firstName: value})}
            required
          />
          <Input
            label="Nom de famille"
            value={newPatient.lastName}
            onChange={(value) => setNewPatient({...newPatient, lastName: value})}
            required
          />
        </Grid>

        <Grid cols={2} gap="md">
          <Input
            label="Date de naissance"
            type="date"
            value={newPatient.dateOfBirth}
            onChange={(value) => setNewPatient({...newPatient, dateOfBirth: value})}
            required
          />
          <Select
            label="Sexe"
            value={newPatient.gender}
            onChange={(value) => setNewPatient({...newPatient, gender: value})}
            options={[
              { value: 'M', label: 'Homme' },
              { value: 'F', label: 'Femme' }
            ]}
            required
          />
        </Grid>

        <Grid cols={2} gap="md">
          <Input
            label="Téléphone"
            type="tel"
            value={newPatient.phone}
            onChange={(value) => setNewPatient({...newPatient, phone: value})}
            placeholder="+227 90 12 34 56"
            required
          />
          <Input
            label="Contact d'urgence"
            type="tel"
            value={newPatient.emergencyContact}
            onChange={(value) => setNewPatient({...newPatient, emergencyContact: value})}
            placeholder="+227 91 23 45 67"
          />
        </Grid>

        <Input
          label="Adresse"
          value={newPatient.address}
          onChange={(value) => setNewPatient({...newPatient, address: value})}
          placeholder="Quartier, Ville"
        />

        <Select
          label="Langue préférée"
          value={newPatient.preferredLanguage}
          onChange={(value) => setNewPatient({...newPatient, preferredLanguage: value})}
          options={[
            { value: 'french', label: 'Français' },
            { value: 'hausa', label: 'Hausa' }
          ]}
          required
        />

        <Input
          label="Antécédents médicaux"
          value={newPatient.medicalHistory}
          onChange={(value) => setNewPatient({...newPatient, medicalHistory: value})}
          placeholder="Maladies chroniques, interventions chirurgicales..."
        />

        <Input
          label="Allergies"
          value={newPatient.allergies}
          onChange={(value) => setNewPatient({...newPatient, allergies: value})}
          placeholder="Médicaments, aliments..."
        />

        <div className="flex justify-end space-x-3 pt-6">
          <Button variant="ghost" onClick={() => setShowPatientForm(false)}>
            Annuler
          </Button>
          <Button onClick={() => {
            // Add patient logic here
            console.log('Adding patient:', newPatient);
            setShowPatientForm(false);
            setNewPatient({
              firstName: '',
              lastName: '',
              dateOfBirth: '',
              gender: '',
              phone: '',
              emergencyContact: '',
              address: '',
              preferredLanguage: '',
              medicalHistory: '',
              allergies: ''
            });
          }}>
            Créer le patient
          </Button>
        </div>
      </div>
    </Modal>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Modern Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <Container maxWidth="full">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <H3 className="text-sky-600">SahaCare</H3>
              
              <nav className="flex space-x-1">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'dashboard'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <ModernCalendarIconHero className="w-4 h-4 inline mr-2" />
                  Tableau de bord
                </button>
                <button
                  onClick={() => setCurrentView('patients')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'patients'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-2" />
                  Patients
                </button>
                <button
                  onClick={() => setCurrentView('appointments')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'appointments'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  Rendez-vous
                </button>
                <button
                  onClick={() => setCurrentView('prescriptions')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'prescriptions'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Prescription className="w-4 h-4 inline mr-2" />
                  Prescriptions
                </button>
                <button
                  onClick={() => setCurrentView('pharmacy')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'pharmacy'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Pharmacy className="w-4 h-4 inline mr-2" />
                  Pharmacie
                </button>
                <button
                  onClick={() => setCurrentView('admin')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'admin'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Admin className="w-4 h-4 inline mr-2" />
                  Admin
                </button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
              >
                {currentLanguage === 'french' ? 'FR' : 'HA'}
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <main className="py-8">
        <Container maxWidth="full">
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'patients' && renderPatients()}
          {currentView === 'appointments' && renderAppointments()}
          {currentView === 'prescriptions' && renderPrescriptions()}
          {currentView === 'pharmacy' && renderPharmacy()}
          {currentView === 'admin' && renderAdmin()}
        </Container>
      </main>

      {/* Modals */}
      <PatientFormModal />
    </div>
  );
};

export default ModernCompleteApp;