import React, { useState, useEffect } from 'react';
import { format, isToday } from 'date-fns';
import PrintPreview from './PrintPreview';
import QueueTokens from './QueueTokens';
import PanicMode from './PanicMode';

interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  phoneNumber: string;
  serviceType: string;
  appointmentDate: Date;
  appointmentTime: string;
  status: 'pending' | 'confirmed' | 'arrived' | 'completed' | 'cancelled' | 'no_show';
  specialInstructions?: string;
  confirmationNumber: string;
}

interface EmergencyPrintProps {
  clinicId: string;
  selectedDate: Date;
  isOfflineMode: boolean;
  appointments: Appointment[];
  currentLanguage: 'french' | 'hausa';
  onPrintComplete: (success: boolean) => void;
}

const translations = {
  hausa: {
    emergencyPrint: 'Buga na Gaggawa',
    printToday: 'BUGA YAWU',
    panicMode: 'YANAYIN GAGGAWA',
    dailyRoster: 'Lissafin Yawu',
    queueTokens: 'Alamun Layi',
    printPreview: 'Duba Bugu',
    offline: 'Babu Intanet',
    printing: 'Ana Bugawa...',
    printSuccess: 'Bugu ya yi nasara',
    printError: 'Kuskuren bugu',
    appointments: 'Alƙawali',
    emergency: 'Gaggawa',
    roster: 'Lissafi',
    tokens: 'Alamai'
  },
  french: {
    emergencyPrint: 'Impression d\'Urgence',
    printToday: 'IMPRIMER AUJOURD\'HUI',
    panicMode: 'MODE PANIQUE',
    dailyRoster: 'Liste Quotidienne',
    queueTokens: 'Jetons de File',
    printPreview: 'Aperçu d\'Impression',
    offline: 'Hors Ligne',
    printing: 'Impression...',
    printSuccess: 'Impression réussie',
    printError: 'Erreur d\'impression',
    appointments: 'Rendez-vous',
    emergency: 'Urgence',
    roster: 'Liste',
    tokens: 'Jetons'
  }
};

const EmergencyPrint: React.FC<EmergencyPrintProps> = ({
  clinicId,
  selectedDate,
  isOfflineMode,
  appointments,
  currentLanguage,
  onPrintComplete
}) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showTokens, setShowTokens] = useState(false);
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [offlineChangeCount, setOfflineChangeCount] = useState(0);
  const [printStatus, setPrintStatus] = useState<string | null>(null);

  const t = translations[currentLanguage];

  // Filter appointments for selected date
  const todayAppointments = appointments.filter(apt =>
    format(new Date(apt.appointmentDate), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
  );

  // Emergency print handler
  const handleEmergencyPrint = async () => {
    setIsPrinting(true);
    setPrintStatus(null);

    try {
      // Generate print content
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Unable to open print window');
      }

      // Create print document
      const printContent = generateDailyRosterHTML(todayAppointments);
      printWindow.document.write(printContent);
      printWindow.document.close();

      // Trigger print
      printWindow.focus();
      printWindow.print();

      // Handle print completion
      printWindow.onafterprint = () => {
        printWindow.close();
        setPrintStatus(t.printSuccess);
        onPrintComplete(true);
      };

      // Set timeout for print completion
      setTimeout(() => {
        if (printWindow && !printWindow.closed) {
          printWindow.close();
        }
        setIsPrinting(false);
      }, 5000);

    } catch (error) {
      console.error('Print error:', error);
      setPrintStatus(t.printError);
      onPrintComplete(false);
    } finally {
      setIsPrinting(false);
    }
  };

  // Generate HTML for daily roster printing
  const generateDailyRosterHTML = (appointments: Appointment[]): string => {
    const currentTime = new Date();
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const timeStr = format(currentTime, 'HH:mm');

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${t.dailyRoster} - ${dateStr}</title>
      <style>
        @page {
          margin: 20mm;
          size: A4;
        }
        body {
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.4;
          margin: 0;
          padding: 0;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #000;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .clinic-name {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .print-info {
          font-size: 10px;
          color: #666;
          margin-top: 10px;
        }
        .emergency-banner {
          background-color: #ffebee;
          border: 2px solid #f44336;
          padding: 10px;
          margin-bottom: 20px;
          text-align: center;
          font-weight: bold;
          color: #d32f2f;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
          font-size: 11px;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        .status-pending { background-color: #fff3cd; }
        .status-confirmed { background-color: #d4edda; }
        .status-arrived { background-color: #cce5ff; }
        .status-completed { background-color: #e2e3e5; }
        .status-cancelled { background-color: #f8d7da; }
        .status-no_show { background-color: #ffe6cc; }
        .footer {
          margin-top: 30px;
          border-top: 1px solid #ddd;
          padding-top: 10px;
          font-size: 10px;
        }
        .qr-placeholder {
          width: 50px;
          height: 50px;
          border: 1px solid #ddd;
          display: inline-block;
          text-align: center;
          line-height: 50px;
          font-size: 8px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="clinic-name">SahaCare Health Clinic</div>
        <div class="clinic-name">${currentLanguage === 'hausa' ? 'Asibitin Lafiya SahaCare' : 'Clinique de Santé SahaCare'}</div>
        <div class="print-info">
          ${t.dailyRoster} - ${format(selectedDate, 'dd/MM/yyyy')}<br>
          ${currentLanguage === 'hausa' ? 'Lokacin Bugu' : 'Imprimé le'}: ${format(currentTime, 'dd/MM/yyyy HH:mm')}<br>
          ${isOfflineMode ? '⚠️ ' + t.offline : '🟢 Online'}
        </div>
      </div>

      ${isOfflineMode ? `
      <div class="emergency-banner">
        🚨 ${t.panicMode} - ${t.offline}
        ${offlineChangeCount > 0 ? `<br>${offlineChangeCount} changes cached for sync` : ''}
      </div>
      ` : ''}

      <table>
        <thead>
          <tr>
            <th>QR</th>
            <th>${currentLanguage === 'hausa' ? 'Lokaci' : 'Heure'}</th>
            <th>${currentLanguage === 'hausa' ? 'Majiyyaci' : 'Patient'}</th>
            <th>${currentLanguage === 'hausa' ? 'Waya' : 'Téléphone'}</th>
            <th>${currentLanguage === 'hausa' ? 'Sabis' : 'Service'}</th>
            <th>${currentLanguage === 'hausa' ? 'Matsayi' : 'Statut'}</th>
            <th>${currentLanguage === 'hausa' ? 'Bayani' : 'Notes'}</th>
            <th>${currentLanguage === 'hausa' ? 'Lambar Tabbatarwa' : 'N° Confirmation'}</th>
          </tr>
        </thead>
        <tbody>
          ${appointments.map(apt => `
            <tr class="status-${apt.status}">
              <td>
                <div class="qr-placeholder">QR</div>
              </td>
              <td><strong>${apt.appointmentTime}</strong></td>
              <td><strong>${apt.patientName}</strong></td>
              <td>${apt.phoneNumber}</td>
              <td>${apt.serviceType}</td>
              <td>${apt.status.toUpperCase()}</td>
              <td>${apt.specialInstructions || '-'}</td>
              <td>${apt.confirmationNumber}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="footer">
        <p><strong>${currentLanguage === 'hausa' ? 'Jimla Alƙawali' : 'Total Rendez-vous'}:</strong> ${appointments.length}</p>
        <p><strong>${currentLanguage === 'hausa' ? 'Lambar Gaggawa' : 'Contact d\'Urgence'}:</strong> +227 70 00 00 00</p>
        <p><strong>${currentLanguage === 'hausa' ? 'Bayani' : 'Instructions'}:</strong>
          ${currentLanguage === 'hausa'
            ? 'Yi amfani da wannan takarda idan na\'ura ya rushe. Duba QR code don dawo da bayanan majiyyaci.'
            : 'Utiliser cette feuille si le système tombe en panne. Scanner les QR codes pour récupérer les données patients.'
          }
        </p>
      </div>
    </body>
    </html>
    `;
  };

  return (
    <div className="emergency-print-container bg-white rounded-xl shadow-sm p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            🖨️ {t.emergencyPrint}
            {isOfflineMode && (
              <span className="ml-3 px-2 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
                {t.offline}
              </span>
            )}
          </h3>
          <p className="text-gray-600">
            {format(selectedDate, 'dd/MM/yyyy')} - {todayAppointments.length} {t.appointments}
          </p>
        </div>

        {/* Panic Mode Button */}
        <button
          onClick={() => setIsPanicMode(!isPanicMode)}
          className={`px-6 py-4 rounded-lg font-bold text-white transition-all transform hover:scale-105 ${
            isPanicMode
              ? 'bg-red-600 hover:bg-red-700 animate-pulse'
              : 'bg-orange-500 hover:bg-orange-600'
          }`}
          style={{ minWidth: '150px', minHeight: '100px' }}
        >
          🚨<br />
          {t.panicMode}
        </button>
      </div>

      {/* Print Status */}
      {printStatus && (
        <div className={`mb-4 p-3 rounded-lg ${
          printStatus === t.printSuccess
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {printStatus}
        </div>
      )}

      {/* Main Print Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Emergency Print Today Button */}
        <button
          onClick={handleEmergencyPrint}
          disabled={isPrinting || todayAppointments.length === 0}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-6 px-8 rounded-lg transition-all transform hover:scale-105 disabled:transform-none"
          style={{ minWidth: '200px', minHeight: '80px' }}
        >
          {isPrinting ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
              {t.printing}
            </div>
          ) : (
            <>
              🖨️<br />
              <span className="text-xl">{t.printToday}</span><br />
              <span className="text-sm">({todayAppointments.length} {t.appointments})</span>
            </>
          )}
        </button>

        {/* Print Preview Button */}
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-6 px-8 rounded-lg transition-all transform hover:scale-105"
        >
          👁️<br />
          {t.printPreview}
        </button>

        {/* Queue Tokens Button */}
        <button
          onClick={() => setShowTokens(!showTokens)}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-6 px-8 rounded-lg transition-all transform hover:scale-105"
        >
          🎫<br />
          {t.queueTokens}
        </button>
      </div>

      {/* Conditional Components */}
      {showPreview && (
        <PrintPreview
          appointments={todayAppointments}
          selectedDate={selectedDate}
          currentLanguage={currentLanguage}
          isOfflineMode={isOfflineMode}
          onClose={() => setShowPreview(false)}
        />
      )}

      {showTokens && (
        <QueueTokens
          appointments={todayAppointments}
          currentLanguage={currentLanguage}
          onClose={() => setShowTokens(false)}
          onTokensPrinted={(count) => {
            console.log(`${count} tokens printed`);
            setShowTokens(false);
          }}
        />
      )}

      {isPanicMode && (
        <PanicMode
          isActive={isPanicMode}
          changeCount={offlineChangeCount}
          currentLanguage={currentLanguage}
          onModeToggle={() => setIsPanicMode(false)}
          onSyncTrigger={() => {
            // Trigger sync when connection is restored
            setOfflineChangeCount(0);
          }}
        />
      )}
    </div>
  );
};

export default EmergencyPrint;