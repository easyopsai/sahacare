import React, { useState, useRef, useEffect } from 'react';

interface Appointment {
  id: string;
  patientName: string;
  phoneNumber: string;
  time: string;
  date: string;
  type: 'consultation' | 'follow-up' | 'emergency' | 'vaccination';
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  isProxy?: boolean;
  proxyRelation?: string;
  paymentStatus?: 'paid' | 'pending' | 'failed';
  amount?: number;
}

interface EmergencyPrintInterfaceProps {
  appointments: Appointment[];
  currentLanguage: 'hausa' | 'french';
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  printDate?: Date;
  emergencyMode?: boolean;
}

const EmergencyPrintInterface: React.FC<EmergencyPrintInterfaceProps> = ({
  appointments,
  currentLanguage,
  clinicName,
  clinicAddress,
  clinicPhone,
  printDate = new Date(),
  emergencyMode = false
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(printDate.toISOString().split('T')[0]);
  const [selectedType, setSelectedType] = useState<'all' | 'today' | 'tomorrow' | 'week'>('today');
  const [includePayments, setIncludePayments] = useState<boolean>(true);
  const [includeCancelled, setIncludeCancelled] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);

  const t = {
    hausa: {
      title: 'Buga Lissafin Aloka - Gaggawa',
      emergencyMode: 'Yanayin Gaggawa',
      offlineBackup: 'Madadin Kashe Layi',
      selectDate: 'Zaɓi Rana',
      selectType: 'Nau\'in Rahoto',
      options: {
        all: 'Duk Aloka',
        today: 'Aloka na Yau',
        tomorrow: 'Aloka na Gobe',
        week: 'Aloka na Mako'
      },
      includePayments: 'Haɗa Bayanan Biyan Kuɗi',
      includeCancelled: 'Haɗa da Aloka da aka Soke',
      print: 'Buga Rahoto',
      emergencyPrint: 'Buga Gaggawa',
      offlineMode: 'Yanayin Kashe Layi',
      status: {
        scheduled: 'An shirya',
        confirmed: 'An tabbatar',
        completed: 'An gama',
        cancelled: 'An soke'
      },
      appointmentType: {
        consultation: 'Dubawa',
        'follow-up': 'Bibiya',
        emergency: 'Gaggawa',
        vaccination: 'Allurar rigakafi'
      },
      paymentStatus: {
        paid: 'An biya',
        pending: 'Yana jira',
        failed: 'Ya gaza'
      },
      patientInfo: 'Bayanan Majiyyaci',
      appointmentDetails: 'Cikakkun Bayanan Aloka',
      printInstructions: 'Umarnin Bugawa',
      backupInstructions: 'Umarnin Ajiyar Madadin',
      clinicInfo: 'Bayanan Asibitin',
      totalAppointments: 'Jimlar Aloka',
      reportGenerated: 'An samar da rahoto',
      powerOutage: 'An katse wutar lantarki',
      networkDown: 'Haɗin yanar gizo ya karye'
    },
    french: {
      title: 'Impression Rendez-vous - Urgence',
      emergencyMode: 'Mode Urgence',
      offlineBackup: 'Sauvegarde Hors-ligne',
      selectDate: 'Sélectionner la date',
      selectType: 'Type de rapport',
      options: {
        all: 'Tous les rendez-vous',
        today: 'Rendez-vous d\'aujourd\'hui',
        tomorrow: 'Rendez-vous de demain',
        week: 'Rendez-vous de la semaine'
      },
      includePayments: 'Inclure les informations de paiement',
      includeCancelled: 'Inclure les rendez-vous annulés',
      print: 'Imprimer le rapport',
      emergencyPrint: 'Impression d\'urgence',
      offlineMode: 'Mode hors-ligne',
      status: {
        scheduled: 'Programmé',
        confirmed: 'Confirmé',
        completed: 'Terminé',
        cancelled: 'Annulé'
      },
      appointmentType: {
        consultation: 'Consultation',
        'follow-up': 'Suivi',
        emergency: 'Urgence',
        vaccination: 'Vaccination'
      },
      paymentStatus: {
        paid: 'Payé',
        pending: 'En attente',
        failed: 'Échoué'
      },
      patientInfo: 'Informations patient',
      appointmentDetails: 'Détails du rendez-vous',
      printInstructions: 'Instructions d\'impression',
      backupInstructions: 'Instructions de sauvegarde',
      clinicInfo: 'Informations clinique',
      totalAppointments: 'Total rendez-vous',
      reportGenerated: 'Rapport généré le',
      powerOutage: 'Panne de courant',
      networkDown: 'Réseau indisponible'
    }
  };

  const messages = t[currentLanguage];

  // Detect offline mode
  useEffect(() => {
    const handleOnline = () => setIsOfflineMode(false);
    const handleOffline = () => setIsOfflineMode(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    setIsOfflineMode(!navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Filter appointments based on selected criteria
  const getFilteredAppointments = (): Appointment[] => {
    let filtered = [...appointments];

    // Filter by date range
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const weekFromNow = new Date(today);
    weekFromNow.setDate(today.getDate() + 7);

    switch (selectedType) {
      case 'today':
        filtered = filtered.filter(apt => 
          new Date(apt.date).toDateString() === today.toDateString()
        );
        break;
      case 'tomorrow':
        filtered = filtered.filter(apt => 
          new Date(apt.date).toDateString() === tomorrow.toDateString()
        );
        break;
      case 'week':
        filtered = filtered.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate >= today && aptDate <= weekFromNow;
        });
        break;
      case 'all':
      default:
        // No date filtering
        break;
    }

    // Filter cancelled appointments
    if (!includeCancelled) {
      filtered = filtered.filter(apt => apt.status !== 'cancelled');
    }

    // Sort by date and time
    return filtered.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateA.getTime() - dateB.getTime();
    });
  };

  const formatCFA = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR');
  };

  const handlePrint = () => {
    if (printRef.current) {
      // Focus the printable area
      const printContent = printRef.current.innerHTML;
      const originalContent = document.body.innerHTML;

      document.body.innerHTML = printContent;
      window.print();
      document.body.innerHTML = originalContent;
      
      // Reload to restore React state
      window.location.reload();
    }
  };

  const handleEmergencyPrint = () => {
    // Simplified emergency print - no formatting, just essential data
    const essentialData = getFilteredAppointments().map(apt => 
      `${apt.patientName} | ${apt.phoneNumber} | ${apt.date} ${apt.time} | ${messages.appointmentType[apt.type]} | ${messages.status[apt.status]}`
    ).join('\n');

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${messages.emergencyPrint} - ${clinicName}</title>
            <style>
              body { font-family: 'Courier New', monospace; font-size: 10pt; margin: 20px; }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
              .emergency { background: #ff0000; color: white; padding: 5px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="emergency">${messages.emergencyMode.toUpperCase()}</div>
            <div class="header">
              <h1>${clinicName}</h1>
              <p>${clinicAddress}</p>
              <p>Tel: ${clinicPhone}</p>
              <p>${messages.reportGenerated}: ${new Date().toLocaleString()}</p>
            </div>
            <pre>${essentialData}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const filteredAppointments = getFilteredAppointments();

  return (
    <div className="emergency-print-interface bg-white p-6 max-w-6xl mx-auto">
      {/* Emergency Status Bar */}
      {(emergencyMode || isOfflineMode) && (
        <div className="emergency-status bg-red-100 border border-red-400 rounded-lg p-4 mb-6">
          <div className="flex items-center text-red-800">
            <span className="text-2xl mr-3">🚨</span>
            <div className="flex-1">
              <h3 className="font-bold text-lg">
                {emergencyMode ? messages.emergencyMode : messages.offlineMode}
              </h3>
              <p className="text-sm">
                {isOfflineMode ? messages.networkDown : messages.powerOutage}
              </p>
            </div>
            <button
              onClick={handleEmergencyPrint}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              {messages.emergencyPrint}
            </button>
          </div>
        </div>
      )}

      {/* Print Controls */}
      <div className="print-controls bg-gray-50 rounded-lg p-6 mb-6 no-print">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {messages.title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {messages.selectDate}
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {messages.selectType}
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="today">{messages.options.today}</option>
              <option value="tomorrow">{messages.options.tomorrow}</option>
              <option value="week">{messages.options.week}</option>
              <option value="all">{messages.options.all}</option>
            </select>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={includePayments}
                onChange={(e) => setIncludePayments(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{messages.includePayments}</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={includeCancelled}
                onChange={(e) => setIncludeCancelled(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{messages.includeCancelled}</span>
            </label>
          </div>
        </div>

        {/* Print Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg flex items-center"
          >
            <span className="mr-2">🖨️</span>
            {messages.print}
          </button>
        </div>
      </div>

      {/* Printable Content */}
      <div ref={printRef} className="printable-content">
        {/* Header */}
        <div className="print-header text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">{clinicName}</h1>
          <p className="text-gray-600 mb-1">{clinicAddress}</p>
          <p className="text-gray-600 mb-4">Tel: {clinicPhone}</p>
          
          <div className="border-t border-b border-gray-300 py-3 my-4">
            <h2 className="text-xl font-semibold">
              {messages.title}
            </h2>
            <p className="text-sm text-gray-600">
              {messages.reportGenerated}: {new Date().toLocaleString()}
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="print-summary bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{filteredAppointments.length}</div>
              <div className="text-sm text-gray-600">{messages.totalAppointments}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {filteredAppointments.filter(a => a.status === 'confirmed').length}
              </div>
              <div className="text-sm text-gray-600">{messages.status.confirmed}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {filteredAppointments.filter(a => a.status === 'scheduled').length}
              </div>
              <div className="text-sm text-gray-600">{messages.status.scheduled}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {filteredAppointments.filter(a => a.status === 'cancelled').length}
              </div>
              <div className="text-sm text-gray-600">{messages.status.cancelled}</div>
            </div>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="appointments-table">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  {messages.patientInfo}
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  {messages.appointmentDetails}
                </th>
                {includePayments && (
                  <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                    {messages.includePayments}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment) => (
                <tr key={appointment.id} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-4 py-3">
                    <div className="font-medium">{appointment.patientName}</div>
                    <div className="text-sm text-gray-600">{appointment.phoneNumber}</div>
                    {appointment.isProxy && (
                      <div className="text-xs text-blue-600">
                        {currentLanguage === 'hausa' ? 'Wakili:' : 'Représentant:'} {appointment.proxyRelation}
                      </div>
                    )}
                  </td>
                  <td className="border border-gray-300 px-4 py-3">
                    <div className="font-medium">
                      {formatDate(appointment.date)} - {appointment.time}
                    </div>
                    <div className="text-sm text-gray-600">
                      {messages.appointmentType[appointment.type]}
                    </div>
                    <div className={`text-sm font-medium ${
                      appointment.status === 'confirmed' ? 'text-green-600' :
                      appointment.status === 'scheduled' ? 'text-orange-600' :
                      appointment.status === 'completed' ? 'text-blue-600' :
                      'text-red-600'
                    }`}>
                      {messages.status[appointment.status]}
                    </div>
                    {appointment.notes && (
                      <div className="text-xs text-gray-500 mt-1">
                        {appointment.notes}
                      </div>
                    )}
                  </td>
                  {includePayments && (
                    <td className="border border-gray-300 px-4 py-3">
                      {appointment.amount && (
                        <div className="font-medium">{formatCFA(appointment.amount)}</div>
                      )}
                      {appointment.paymentStatus && (
                        <div className={`text-sm font-medium ${
                          appointment.paymentStatus === 'paid' ? 'text-green-600' :
                          appointment.paymentStatus === 'pending' ? 'text-orange-600' :
                          'text-red-600'
                        }`}>
                          {messages.paymentStatus[appointment.paymentStatus]}
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="print-footer mt-8 text-center text-sm text-gray-600 border-t pt-4">
          <p>🏥 SahaCare Niger - {currentLanguage === 'hausa' ? 'Lafiya ga duka' : 'Santé pour tous'} 🇳🇪</p>
          <p>{messages.reportGenerated}: {new Date().toLocaleString()}</p>
          {(emergencyMode || isOfflineMode) && (
            <p className="text-red-600 font-medium">
              ⚠️ {emergencyMode ? messages.emergencyMode : messages.offlineMode}
            </p>
          )}
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .printable-content {
            font-family: 'Courier New', monospace;
            font-size: 10pt;
            line-height: 1.3;
          }
          table {
            page-break-inside: avoid;
          }
          thead {
            display: table-header-group;
          }
          tr {
            page-break-inside: avoid;
          }
          .print-header {
            page-break-after: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default EmergencyPrintInterface;