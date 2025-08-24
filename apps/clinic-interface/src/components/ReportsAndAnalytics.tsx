import React, { useState, useEffect } from 'react';

interface AnalyticsData {
  appointments: {
    total: number;
    completed: number;
    cancelled: number;
    noShows: number;
    byMonth: Array<{ month: string; count: number; revenue: number }>;
    byService: Array<{ service: string; count: number; percentage: number }>;
    peakHours: Array<{ hour: number; count: number }>;
  };
  patients: {
    total: number;
    new: number;
    returning: number;
    byAge: Array<{ ageGroup: string; count: number; percentage: number }>;
    byGender: { male: number; female: number };
    byLanguage: { hausa: number; french: number };
  };
  revenue: {
    totalRevenue: number;
    paidAmount: number;
    pendingAmount: number;
    byPaymentMethod: Array<{ method: string; amount: number; percentage: number }>;
    monthlyRevenue: Array<{ month: string; amount: number }>;
  };
  cultural: {
    prayerTimeConflicts: number;
    ramadanAppointments: number;
    culturalHolidays: number;
    preferredLanguageStats: { hausa: number; french: number };
  };
  performance: {
    averageWaitTime: number;
    patientSatisfaction: number;
    doctorUtilization: Array<{ doctor: string; utilization: number }>;
    systemUptime: number;
  };
}

interface ReportsAndAnalyticsProps {
  currentLanguage: 'hausa' | 'french';
  userRole: 'doctor' | 'nurse' | 'receptionist' | 'admin';
  dateRange: {
    start: string;
    end: string;
  };
  onDateRangeChange: (range: { start: string; end: string }) => void;
}

const ReportsAndAnalytics: React.FC<ReportsAndAnalyticsProps> = ({
  currentLanguage,
  userRole,
  dateRange,
  onDateRangeChange
}) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [selectedReport, setSelectedReport] = useState<'overview' | 'appointments' | 'patients' | 'revenue' | 'cultural' | 'performance'>('overview');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [customDateRange, setCustomDateRange] = useState(false);

  const t = {
    hausa: {
      reportsAndAnalytics: 'Rahotanni da Nazari',
      dashboard: 'Allon Bayani',
      generateReport: 'Samar da Rahoto',
      exportReport: 'Fito da Rahoto',
      dateRange: 'Kewayon Rana',
      customRange: 'Kewayon Zabi',
      
      // Report types
      overview: 'Gaba Ɗaya',
      appointments: 'Aloku',
      patients: 'Majiyyata',
      revenue: 'Kudaden Shiga',
      cultural: 'Al\'ada',
      performance: 'Aiki',
      
      // Time periods
      today: 'Yau',
      thisWeek: 'Wannan Mako',
      thisMonth: 'Wannan Wata',
      lastMonth: 'Watan da ya wuce',
      last3Months: 'Watanni 3 da suka wuce',
      thisYear: 'Wannan Shekara',
      
      // Metrics
      totalAppointments: 'Jimlar Aloku',
      completedAppointments: 'Aloku da aka Gama',
      cancelledAppointments: 'Aloku da aka Soke',
      noShowAppointments: 'Aloku ba su zo ba',
      totalPatients: 'Jimlar Majiyyata',
      newPatients: 'Sabbin Majiyyata',
      returningPatients: 'Majiyyatan da suka sake Zuwa',
      totalRevenue: 'Jimlar Kudaden Shiga',
      paidAmount: 'Adadin da aka Biya',
      pendingAmount: 'Adadin da ke Jira',
      
      // Demographics
      byAge: 'Ta Shekarun Rayuwa',
      byGender: 'Ta Jinsi',
      byLanguage: 'Ta Harshe',
      ageGroups: {
        '0-5': 'Yara 0-5 shekaru',
        '6-17': 'Yara 6-17 shekaru',
        '18-35': 'Matasa 18-35 shekaru',
        '36-55': 'Manya 36-55 shekaru',
        '56+': 'Manya 56+ shekaru'
      },
      
      // Payment methods
      paymentMethods: {
        cash: 'Tsabar Kuɗi',
        'airtel-money': 'Airtel Money',
        'moov-money': 'Moov Money',
        insurance: 'Insurance'
      },
      
      // Cultural metrics
      prayerTimeConflicts: 'Rikice-rikice na Lokacin Salla',
      ramadanAppointments: 'Aloku a lokacin Ramadan',
      culturalHolidays: 'Ranakun Biki na Al\'ada',
      languagePreferences: 'Zaɓuɓɓukan Harshe',
      
      // Performance metrics
      averageWaitTime: 'Matsakaicin Lokacin Jira',
      patientSatisfaction: 'Jin Daɗin Majiyyata',
      doctorUtilization: 'Amfanin Likitoci',
      systemUptime: 'Lokacin da Tsarin ke Aiki',
      
      // Chart labels
      appointments_chart: 'Kididdigan Aloku',
      revenue_chart: 'Kudaden Shiga',
      patients_chart: 'Majiyyata',
      
      // Export formats
      exportPDF: 'Fito da PDF',
      exportExcel: 'Fito da Excel',
      exportCSV: 'Fito da CSV',
      print: 'Buga',
      
      // Status
      loading: 'Ana ɗaukarwa...',
      noData: 'Babu bayanai',
      error: 'Matsala ta faru'
    },
    french: {
      reportsAndAnalytics: 'Rapports et Analyses',
      dashboard: 'Tableau de bord',
      generateReport: 'Générer rapport',
      exportReport: 'Exporter rapport',
      dateRange: 'Période',
      customRange: 'Période personnalisée',
      
      // Report types
      overview: 'Vue d\'ensemble',
      appointments: 'Rendez-vous',
      patients: 'Patients',
      revenue: 'Revenus',
      cultural: 'Culturel',
      performance: 'Performance',
      
      // Time periods
      today: 'Aujourd\'hui',
      thisWeek: 'Cette semaine',
      thisMonth: 'Ce mois',
      lastMonth: 'Mois dernier',
      last3Months: '3 derniers mois',
      thisYear: 'Cette année',
      
      // Metrics
      totalAppointments: 'Total rendez-vous',
      completedAppointments: 'RDV terminés',
      cancelledAppointments: 'RDV annulés',
      noShowAppointments: 'Absents',
      totalPatients: 'Total patients',
      newPatients: 'Nouveaux patients',
      returningPatients: 'Patients de retour',
      totalRevenue: 'Revenus totaux',
      paidAmount: 'Montant payé',
      pendingAmount: 'Montant en attente',
      
      // Demographics
      byAge: 'Par âge',
      byGender: 'Par sexe',
      byLanguage: 'Par langue',
      ageGroups: {
        '0-5': 'Enfants 0-5 ans',
        '6-17': 'Jeunes 6-17 ans',
        '18-35': 'Adultes 18-35 ans',
        '36-55': 'Adultes 36-55 ans',
        '56+': 'Seniors 56+ ans'
      },
      
      // Payment methods
      paymentMethods: {
        cash: 'Espèces',
        'airtel-money': 'Airtel Money',
        'moov-money': 'Moov Money',
        insurance: 'Assurance'
      },
      
      // Cultural metrics
      prayerTimeConflicts: 'Conflits heure de prière',
      ramadanAppointments: 'RDV pendant Ramadan',
      culturalHolidays: 'Jours fériés culturels',
      languagePreferences: 'Préférences linguistiques',
      
      // Performance metrics
      averageWaitTime: 'Temps d\'attente moyen',
      patientSatisfaction: 'Satisfaction patients',
      doctorUtilization: 'Utilisation médecins',
      systemUptime: 'Disponibilité système',
      
      // Chart labels
      appointments_chart: 'Graphique RDV',
      revenue_chart: 'Graphique Revenus',
      patients_chart: 'Graphique Patients',
      
      // Export formats
      exportPDF: 'Exporter PDF',
      exportExcel: 'Exporter Excel',
      exportCSV: 'Exporter CSV',
      print: 'Imprimer',
      
      // Status
      loading: 'Chargement...',
      noData: 'Aucune donnée',
      error: 'Erreur survenue'
    }
  };

  const messages = t[currentLanguage];

  // Generate mock analytics data
  useEffect(() => {
    setIsGeneratingReport(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const mockData: AnalyticsData = {
        appointments: {
          total: 1247,
          completed: 1086,
          cancelled: 89,
          noShows: 72,
          byMonth: [
            { month: 'Jan', count: 98, revenue: 245000 },
            { month: 'Fév', count: 112, revenue: 280000 },
            { month: 'Mar', count: 127, revenue: 317500 },
            { month: 'Avr', count: 143, revenue: 357500 },
            { month: 'Mai', count: 156, revenue: 390000 },
            { month: 'Juin', count: 134, revenue: 335000 },
            { month: 'Juil', count: 121, revenue: 302500 },
            { month: 'Aoû', count: 147, revenue: 367500 }
          ],
          byService: [
            { service: 'Consultation générale', count: 567, percentage: 45.5 },
            { service: 'Consultation pédiatrique', count: 234, percentage: 18.8 },
            { service: 'Vaccination', count: 189, percentage: 15.2 },
            { service: 'Suivi', count: 167, percentage: 13.4 },
            { service: 'Urgence', count: 90, percentage: 7.1 }
          ],
          peakHours: [
            { hour: 8, count: 45 },
            { hour: 9, count: 78 },
            { hour: 10, count: 92 },
            { hour: 11, count: 85 },
            { hour: 14, count: 67 },
            { hour: 15, count: 71 },
            { hour: 16, count: 58 },
            { hour: 17, count: 43 }
          ]
        },
        patients: {
          total: 892,
          new: 234,
          returning: 658,
          byAge: [
            { ageGroup: '0-5', count: 156, percentage: 17.5 },
            { ageGroup: '6-17', count: 189, percentage: 21.2 },
            { ageGroup: '18-35', count: 267, percentage: 29.9 },
            { ageGroup: '36-55', count: 198, percentage: 22.2 },
            { ageGroup: '56+', count: 82, percentage: 9.2 }
          ],
          byGender: { male: 423, female: 469 },
          byLanguage: { hausa: 534, french: 358 }
        },
        revenue: {
          totalRevenue: 3117500,
          paidAmount: 2734125,
          pendingAmount: 383375,
          byPaymentMethod: [
            { method: 'airtel-money', amount: 1367250, percentage: 43.9 },
            { method: 'moov-money', amount: 934125, percentage: 30.0 },
            { method: 'cash', amount: 623750, percentage: 20.0 },
            { method: 'insurance', amount: 192375, percentage: 6.1 }
          ],
          monthlyRevenue: [
            { month: 'Jan', amount: 245000 },
            { month: 'Fév', amount: 280000 },
            { month: 'Mar', amount: 317500 },
            { month: 'Avr', amount: 357500 },
            { month: 'Mai', amount: 390000 },
            { month: 'Juin', amount: 335000 },
            { month: 'Juil', amount: 302500 },
            { month: 'Aoû', amount: 367500 }
          ]
        },
        cultural: {
          prayerTimeConflicts: 23,
          ramadanAppointments: 145,
          culturalHolidays: 8,
          preferredLanguageStats: { hausa: 60, french: 40 }
        },
        performance: {
          averageWaitTime: 18, // minutes
          patientSatisfaction: 4.2, // out of 5
          doctorUtilization: [
            { doctor: 'Dr. Aisha Mamman', utilization: 85 },
            { doctor: 'Dr. Ibrahim Souley', utilization: 78 },
            { doctor: 'Dr. Fatima Abdou', utilization: 92 }
          ],
          systemUptime: 99.2 // percentage
        }
      };
      
      setAnalyticsData(mockData);
      setIsGeneratingReport(false);
    }, 1500);
  }, [dateRange]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
    // Mock export functionality
    alert(`${currentLanguage === 'hausa' ? 'Ana fito da' : 'Exportation en'} ${format.toUpperCase()}...`);
  };

  const generateCustomReport = () => {
    setIsGeneratingReport(true);
    // Simulate custom report generation
    setTimeout(() => {
      setIsGeneratingReport(false);
    }, 2000);
  };

  if (!analyticsData) {
    return (
      <div className="reports-analytics bg-white rounded-lg shadow-lg p-6 min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{messages.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-analytics bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{messages.reportsAndAnalytics}</h2>
            <p className="text-gray-600">
              {currentLanguage === 'hausa' 
                ? `Rahoto na ${dateRange.start} zuwa ${dateRange.end}`
                : `Rapport du ${dateRange.start} au ${dateRange.end}`
              }
            </p>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => exportReport('pdf')}
              className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 text-sm"
            >
              📄 {messages.exportPDF}
            </button>
            <button
              onClick={() => exportReport('excel')}
              className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 text-sm"
            >
              📊 {messages.exportExcel}
            </button>
            <button
              onClick={generateCustomReport}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
              disabled={isGeneratingReport}
            >
              {isGeneratingReport ? '⏳' : '📈'} {messages.generateReport}
            </button>
          </div>
        </div>
      </div>

      {/* Report Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-6 overflow-x-auto">
          {[
            { id: 'overview', label: messages.overview, icon: '📊' },
            { id: 'appointments', label: messages.appointments, icon: '📅' },
            { id: 'patients', label: messages.patients, icon: '👥' },
            { id: 'revenue', label: messages.revenue, icon: '💰' },
            { id: 'cultural', label: messages.cultural, icon: '🌙' },
            { id: 'performance', label: messages.performance, icon: '⚡' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedReport(tab.id as any)}
              className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
                selectedReport === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Dashboard */}
      {selectedReport === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">{messages.totalAppointments}</p>
                  <p className="text-2xl font-bold text-blue-900">{analyticsData.appointments.total}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-xl">📅</span>
                </div>
              </div>
              <p className="text-blue-600 text-xs mt-2">
                {analyticsData.appointments.completed} {currentLanguage === 'hausa' ? 'an gama' : 'terminés'}
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">{messages.totalPatients}</p>
                  <p className="text-2xl font-bold text-green-900">{analyticsData.patients.total}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-xl">👥</span>
                </div>
              </div>
              <p className="text-green-600 text-xs mt-2">
                {analyticsData.patients.new} {currentLanguage === 'hausa' ? 'sababbi' : 'nouveaux'}
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">{messages.totalRevenue}</p>
                  <p className="text-2xl font-bold text-purple-900">{formatCurrency(analyticsData.revenue.totalRevenue)}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 text-xl">💰</span>
                </div>
              </div>
              <p className="text-purple-600 text-xs mt-2">
                {formatPercentage((analyticsData.revenue.paidAmount / analyticsData.revenue.totalRevenue) * 100)} {currentLanguage === 'hausa' ? 'an biya' : 'payé'}
              </p>
            </div>

            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">{messages.patientSatisfaction}</p>
                  <p className="text-2xl font-bold text-orange-900">{analyticsData.performance.patientSatisfaction}/5</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 text-xl">⭐</span>
                </div>
              </div>
              <p className="text-orange-600 text-xs mt-2">
                {formatPercentage(analyticsData.performance.systemUptime)} {currentLanguage === 'hausa' ? 'lokacin aiki' : 'disponibilité'}
              </p>
            </div>
          </div>

          {/* Quick Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Appointments by Service */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {currentLanguage === 'hausa' ? 'Aloku Ta Nau\'in Sabis' : 'RDV par Service'}
              </h3>
              <div className="space-y-3">
                {analyticsData.appointments.byService.map((service, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 flex-1">{service.service}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${service.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-800 w-12 text-right">
                        {service.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {currentLanguage === 'hausa' ? 'Hanyoyin Biyan Kuɗi' : 'Méthodes de Paiement'}
              </h3>
              <div className="space-y-3">
                {analyticsData.revenue.byPaymentMethod.map((method, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 flex-1">
                      {messages.paymentMethods[method.method as keyof typeof messages.paymentMethods]}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${method.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-800 w-20 text-right">
                        {formatCurrency(method.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cultural Analytics */}
      {selectedReport === 'cultural' && (
        <div className="space-y-6">
          <div className="bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
              <span className="mr-2">🌙</span>
              {currentLanguage === 'hausa' ? 'Kididdigan Al\'ada da Addini' : 'Analyses Culturelles et Religieuses'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-green-600 text-xl">🕌</span>
                  </div>
                  <p className="text-2xl font-bold text-green-800">{analyticsData.cultural.prayerTimeConflicts}</p>
                  <p className="text-green-600 text-sm">{messages.prayerTimeConflicts}</p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-green-600 text-xl">🌙</span>
                  </div>
                  <p className="text-2xl font-bold text-green-800">{analyticsData.cultural.ramadanAppointments}</p>
                  <p className="text-green-600 text-sm">{messages.ramadanAppointments}</p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-green-600 text-xl">🎊</span>
                  </div>
                  <p className="text-2xl font-bold text-green-800">{analyticsData.cultural.culturalHolidays}</p>
                  <p className="text-green-600 text-sm">{messages.culturalHolidays}</p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-green-600 text-xl">🗣️</span>
                  </div>
                  <p className="text-lg font-bold text-green-800">
                    {formatPercentage(analyticsData.cultural.preferredLanguageStats.hausa)}
                  </p>
                  <p className="text-green-600 text-sm">{currentLanguage === 'hausa' ? 'Harshen Hausa' : 'Langue Hausa'}</p>
                </div>
              </div>
            </div>

            {/* Language Preference Chart */}
            <div className="mt-6 bg-white rounded-lg p-4 border border-green-200">
              <h4 className="font-medium text-gray-800 mb-3">{messages.languagePreferences}</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Hausa</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${analyticsData.patients.byLanguage.hausa / (analyticsData.patients.byLanguage.hausa + analyticsData.patients.byLanguage.french) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12">
                      {analyticsData.patients.byLanguage.hausa}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Français</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${analyticsData.patients.byLanguage.french / (analyticsData.patients.byLanguage.hausa + analyticsData.patients.byLanguage.french) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12">
                      {analyticsData.patients.byLanguage.french}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Analytics */}
      {selectedReport === 'performance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">{messages.averageWaitTime}</h4>
              <p className="text-2xl font-bold text-blue-900">{analyticsData.performance.averageWaitTime} min</p>
              <p className="text-blue-600 text-sm mt-1">
                {analyticsData.performance.averageWaitTime < 20 
                  ? (currentLanguage === 'hausa' ? 'Mai kyau' : 'Excellent')
                  : (currentLanguage === 'hausa' ? 'Ana iya ingantawa' : 'À améliorer')
                }
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-medium text-green-800 mb-2">{messages.patientSatisfaction}</h4>
              <p className="text-2xl font-bold text-green-900">{analyticsData.performance.patientSatisfaction}/5 ⭐</p>
              <p className="text-green-600 text-sm mt-1">
                {formatPercentage(analyticsData.performance.patientSatisfaction * 20)} {currentLanguage === 'hausa' ? 'sun ji daɗi' : 'satisfaction'}
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-medium text-purple-800 mb-2">{messages.systemUptime}</h4>
              <p className="text-2xl font-bold text-purple-900">{formatPercentage(analyticsData.performance.systemUptime)}</p>
              <p className="text-purple-600 text-sm mt-1">
                {currentLanguage === 'hausa' ? 'Tsarin yana aiki' : 'Disponibilité système'}
              </p>
            </div>
          </div>

          {/* Doctor Utilization */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.doctorUtilization}</h3>
            <div className="space-y-4">
              {analyticsData.performance.doctorUtilization.map((doctor, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 flex-1">{doctor.doctor}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          doctor.utilization >= 90 ? 'bg-red-600' :
                          doctor.utilization >= 80 ? 'bg-yellow-600' :
                          'bg-green-600'
                        }`}
                        style={{ width: `${doctor.utilization}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-gray-800 w-12 text-right">
                      {formatPercentage(doctor.utilization)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Export Options Footer */}
      <div className="mt-8 border-t border-gray-200 pt-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            {currentLanguage === 'hausa' 
              ? `Rahoto ya sami sabuwar nasaha: ${new Date().toLocaleString()}`
              : `Rapport mis à jour: ${new Date().toLocaleString()}`
            }
          </p>
          
          <div className="flex space-x-2">
            <button
              onClick={() => window.print()}
              className="text-gray-600 hover:text-gray-800 px-3 py-1 text-sm"
            >
              🖨️ {messages.print}
            </button>
            <button
              onClick={() => exportReport('csv')}
              className="text-gray-600 hover:text-gray-800 px-3 py-1 text-sm"
            >
              📊 {messages.exportCSV}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsAndAnalytics;