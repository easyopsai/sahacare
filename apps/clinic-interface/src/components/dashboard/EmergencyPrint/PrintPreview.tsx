import React from 'react';
import { format } from 'date-fns';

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

interface PrintPreviewProps {
  appointments: Appointment[];
  selectedDate: Date;
  currentLanguage: 'french' | 'hausa';
  isOfflineMode: boolean;
  onClose: () => void;
}

const translations = {
  hausa: {
    printPreview: 'Duba Bugu',
    close: 'Rufe',
    print: 'Buga',
    dailyRoster: 'Lissafin Yawu',
    time: 'Lokaci',
    patient: 'Majiyyaci',
    phone: 'Waya',
    service: 'Sabis',
    status: 'Matsayi',
    notes: 'Bayani',
    confirmation: 'Lambar Tabbatarwa',
    total: 'Jimla',
    appointments: 'Alƙawali',
    emergency: 'Lambar Gaggawa',
    instructions: 'Bayani',
    offline: 'Babu Intanet',
    clinicName: 'Asibitin Lafiya SahaCare'
  },
  french: {
    printPreview: 'Aperçu d\'Impression',
    close: 'Fermer',
    print: 'Imprimer',
    dailyRoster: 'Liste Quotidienne',
    time: 'Heure',
    patient: 'Patient',
    phone: 'Téléphone',
    service: 'Service',
    status: 'Statut',
    notes: 'Notes',
    confirmation: 'N° Confirmation',
    total: 'Total',
    appointments: 'Rendez-vous',
    emergency: 'Contact d\'Urgence',
    instructions: 'Instructions',
    offline: 'Hors Ligne',
    clinicName: 'Clinique de Santé SahaCare'
  }
};

const PrintPreview: React.FC<PrintPreviewProps> = ({
  appointments,
  selectedDate,
  currentLanguage,
  isOfflineMode,
  onClose
}) => {
  const t = translations[currentLanguage];
  const currentTime = new Date();

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      arrived: 'bg-blue-100 text-blue-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
      no_show: 'bg-orange-100 text-orange-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {t.printPreview}
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              🖨️ {t.print}
            </button>
            <button
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              ✕ {t.close}
            </button>
          </div>
        </div>

        {/* Preview Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="print-preview bg-white" id="print-content">
            {/* Print Header */}
            <div className="text-center border-b-2 border-black pb-4 mb-6">
              <h1 className="text-xl font-bold mb-2">SahaCare Health Clinic</h1>
              <h2 className="text-lg font-bold mb-2">{t.clinicName}</h2>
              <div className="text-sm text-gray-600">
                {t.dailyRoster} - {format(selectedDate, 'dd/MM/yyyy')}<br />
                {currentLanguage === 'hausa' ? 'Lokacin Bugu' : 'Imprimé le'}: {format(currentTime, 'dd/MM/yyyy HH:mm')}<br />
                {isOfflineMode ? '⚠️ ' + t.offline : '🟢 Online'}
              </div>
            </div>

            {/* Emergency Banner */}
            {isOfflineMode && (
              <div className="bg-red-50 border-2 border-red-500 p-4 mb-6 text-center font-bold text-red-700">
                🚨 MODE PANIQUE - {t.offline}
              </div>
            )}

            {/* Appointments Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 p-2 text-left">QR</th>
                    <th className="border border-gray-300 p-2 text-left">{t.time}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.patient}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.phone}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.service}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.status}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.notes}</th>
                    <th className="border border-gray-300 p-2 text-left">{t.confirmation}</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt, index) => (
                    <tr key={apt.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border border-gray-300 p-2">
                        <div className="w-12 h-12 border border-gray-400 flex items-center justify-center text-xs">
                          QR
                        </div>
                      </td>
                      <td className="border border-gray-300 p-2 font-bold">
                        {apt.appointmentTime}
                      </td>
                      <td className="border border-gray-300 p-2 font-bold">
                        {apt.patientName}
                      </td>
                      <td className="border border-gray-300 p-2">
                        {apt.phoneNumber}
                      </td>
                      <td className="border border-gray-300 p-2">
                        {apt.serviceType}
                      </td>
                      <td className="border border-gray-300 p-2">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(apt.status)}`}>
                          {apt.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="border border-gray-300 p-2 text-sm">
                        {apt.specialInstructions || '-'}
                      </td>
                      <td className="border border-gray-300 p-2 font-mono text-sm">
                        {apt.confirmationNumber}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-gray-300 text-sm">
              <p className="mb-2">
                <strong>{t.total} {t.appointments}:</strong> {appointments.length}
              </p>
              <p className="mb-2">
                <strong>{t.emergency}:</strong> +227 70 00 00 00
              </p>
              <p className="text-xs text-gray-600">
                <strong>{t.instructions}:</strong> {' '}
                {currentLanguage === 'hausa'
                  ? 'Yi amfani da wannan takarda idan na\'ura ya rushe. Duba QR code don dawo da bayanan majiyyaci.'
                  : 'Utiliser cette feuille si le système tombe en panne. Scanner les QR codes pour récupérer les données patients.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .fixed, .bg-black, .shadow-xl {
            position: static !important;
            background: white !important;
            box-shadow: none !important;
          }
          .print-preview {
            font-size: 12px;
          }
          .border-2 {
            border-width: 2px !important;
          }
          button {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PrintPreview;