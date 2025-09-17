import React, { useState } from 'react';
import { 
  CalendarIcon as Calendar, 
  UsersIcon as Users, 
  DocumentTextIcon as FileText, 
  Cog6ToothIcon as Settings, 
  BellIcon as Bell, 
  MagnifyingGlassIcon as Search, 
  PlusIcon as Plus, 
  ChevronRightIcon as ChevronRight 
} from '@heroicons/react/24/outline';

// Import modern design system
import { 
  Card, 
  Button, 
  Input, 
  Badge, 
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

interface Patient {
  id: string;
  name: string;
  phone: string;
  language: 'french' | 'hausa';
  lastVisit?: string;
}

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  service: string;
  status: 'confirmed' | 'pending' | 'completed';
}

const ModernSahaCareApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'appointments'>('dashboard');
  const [language, setLanguage] = useState<'french' | 'hausa'>('french');

  // Sample data
  const todaysAppointments: Appointment[] = [
    { id: '1', patientName: 'Amina Moussa', time: '09:00', service: 'Consultation générale', status: 'confirmed' },
    { id: '2', patientName: 'Ibrahim Sani', time: '09:30', service: 'Pédiatrie', status: 'pending' },
    { id: '3', patientName: 'Fatima Ali', time: '10:00', service: 'Anténatal', status: 'confirmed' },
    { id: '4', patientName: 'Moussa Garba', time: '10:30', service: 'Consultation générale', status: 'completed' },
  ];

  const recentPatients: Patient[] = [
    { id: '1', name: 'Amina Moussa', phone: '+227 90 12 34 56', language: 'hausa', lastVisit: '2025-09-03' },
    { id: '2', name: 'Ibrahim Sani', phone: '+227 91 23 45 67', language: 'french', lastVisit: '2025-09-01' },
    { id: '3', name: 'Fatima Ali', phone: '+227 92 34 56 78', language: 'hausa', lastVisit: '2025-08-28' },
  ];

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success" size="sm">Confirmé</Badge>;
      case 'pending':
        return <Badge variant="warning" size="sm">En attente</Badge>;
      case 'completed':
        return <Badge variant="default" size="sm">Terminé</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <Grid cols={4} gap="lg">
        <StatsCard 
          value="24" 
          label="Rendez-vous aujourd'hui" 
          color="sky"
          trend="up"
          trendValue="+12%"
          icon={<Calendar className="w-6 h-6" />}
        />
        <StatsCard 
          value="18" 
          label="Patients confirmés" 
          color="emerald"
          trend="up"
          trendValue="+5%"
          icon={<Users className="w-6 h-6" />}
        />
        <StatsCard 
          value="3" 
          label="En attente" 
          color="amber"
          trend="neutral"
          trendValue="0%"
          icon={<Bell className="w-6 h-6" />}
        />
        <StatsCard 
          value="156" 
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
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau rendez-vous
          </Button>
        </Flex>

        <div className="space-y-4">
          {todaysAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              id={appointment.id}
              patientName={appointment.patientName}
              time={appointment.time}
              service={appointment.service}
              status={appointment.status}
              onClick={() => console.log(`Viewing appointment ${appointment.id}`)}
            />
          ))}
        </div>
      </div>

      {/* Recent Patients */}
      <div className="space-y-6">
        <H2>Patients récents</H2>
        <Grid cols={3} gap="md">
          {recentPatients.map((patient) => (
            <Card key={patient.id} hover padding="md">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-slate-900">{patient.name}</div>
                    <BodySmall className="text-slate-600">{patient.phone}</BodySmall>
                  </div>
                  <Badge variant="info" size="sm">
                    {patient.language === 'hausa' ? 'Hausa' : 'Français'}
                  </Badge>
                </div>
                {patient.lastVisit && (
                  <BodySmall className="text-slate-500">
                    Dernière visite: {new Date(patient.lastVisit).toLocaleDateString('fr-FR')}
                  </BodySmall>
                )}
              </div>
            </Card>
          ))}
        </Grid>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion des patients</H2>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nouveau patient
        </Button>
      </Flex>

      <Card>
        <div className="space-y-4">
          <Input 
            placeholder="Rechercher un patient (nom, téléphone...)" 
            className="max-w-md"
          />
          
          <div className="space-y-2">
            {recentPatients.map((patient) => (
              <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                    <span className="text-sky-600 font-semibold">
                      {patient.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{patient.name}</div>
                    <div className="text-sm text-slate-600">{patient.phone}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge variant="info" size="sm">
                    {patient.language === 'hausa' ? 'Hausa' : 'Français'}
                  </Badge>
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

  const renderAppointments = () => (
    <div className="space-y-6">
      <Flex justify="between" align="center">
        <H2>Gestion des rendez-vous</H2>
        <Button>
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
          </div>
          
          <div className="space-y-2">
            {todaysAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-mono text-slate-600 min-w-[4rem]">
                    {appointment.time}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{appointment.patientName}</div>
                    <div className="text-sm text-slate-600">{appointment.service}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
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
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'dashboard'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Tableau de bord
                </button>
                <button
                  onClick={() => setActiveTab('patients')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'patients'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-2" />
                  Patients
                </button>
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'appointments'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  Rendez-vous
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
                onClick={() => setLanguage(language === 'french' ? 'hausa' : 'french')}
              >
                {language === 'french' ? 'FR' : 'HA'}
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
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'patients' && renderPatients()}
          {activeTab === 'appointments' && renderAppointments()}
        </Container>
      </main>
    </div>
  );
};

export default ModernSahaCareApp;