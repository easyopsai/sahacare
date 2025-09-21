import React, { useState } from 'react';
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

interface QueueTokensProps {
  appointments: Appointment[];
  currentLanguage: 'french' | 'hausa';
  onClose: () => void;
  onTokensPrinted: (count: number) => void;
}

const translations = {
  hausa: {
    queueTokens: 'Alamun Layi',
    close: 'Rufe',
    printTokens: 'Buga Alamai',
    printAll: 'Buga Duka',
    printSelected: 'Buga Zaɓaɓɓu',
    token: 'Alama',
    patient: 'Majiyyaci',
    time: 'Lokaci',
    service: 'Sabis',
    confirmation: 'Lambar Tabbatarwa',
    selectAll: 'Zaɓi Duka',
    selected: 'Zaɓaɓɓu',
    clinic: 'Asibitin',
    date: 'Rana',
    instructions: 'Ka riƙe wannan alama har sai an kira ka',
    priority: 'Fifiko'
  },
  french: {
    queueTokens: 'Jetons de File',
    close: 'Fermer',
    printTokens: 'Imprimer Jetons',
    printAll: 'Imprimer Tout',
    printSelected: 'Imprimer Sélectionnés',
    token: 'Jeton',
    patient: 'Patient',
    time: 'Heure',
    service: 'Service',
    confirmation: 'N° Confirmation',
    selectAll: 'Sélectionner Tout',
    selected: 'Sélectionnés',
    clinic: 'Clinique',
    date: 'Date',
    instructions: 'Gardez ce jeton jusqu\'à ce qu\'on vous appelle',
    priority: 'Priorité'
  }
};

const QueueTokens: React.FC<QueueTokensProps> = ({
  appointments,
  currentLanguage,
  onClose,
  onTokensPrinted
}) => {
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);

  const t = translations[currentLanguage];

  // Sort appointments by time
  const sortedAppointments = [...appointments].sort((a, b) =>
    a.appointmentTime.localeCompare(b.appointmentTime)
  );

  const handleSelectAll = () => {
    if (selectedTokens.length === sortedAppointments.length) {
      setSelectedTokens([]);
    } else {
      setSelectedTokens(sortedAppointments.map(apt => apt.id));
    }
  };

  const handleSelectToken = (appointmentId: string) => {
    setSelectedTokens(prev =>
      prev.includes(appointmentId)
        ? prev.filter(id => id !== appointmentId)
        : [...prev, appointmentId]
    );
  };

  const generateTokenHTML = (appointment: Appointment, tokenNumber: number): string => {
    return `
      <div class="token" style="
        width: 58mm;
        min-height: 80mm;
        border: 2px dashed #000;
        margin: 5mm;
        padding: 3mm;
        page-break-inside: avoid;
        font-family: monospace;
        font-size: 10px;
        line-height: 1.2;
        display: inline-block;
        vertical-align: top;
      ">
        <!-- Header -->
        <div style="text-align: center; border-bottom: 1px solid #000; padding-bottom: 2mm; margin-bottom: 2mm;">
          <div style="font-weight: bold; font-size: 12px;">SahaCare</div>
          <div style="font-size: 8px;">${t.clinic}</div>
        </div>

        <!-- Token Number -->
        <div style="text-align: center; margin-bottom: 3mm;">
          <div style="font-size: 24px; font-weight: bold; border: 2px solid #000; padding: 2mm;">
            ${String(tokenNumber).padStart(2, '0')}
          </div>
          <div style="font-size: 8px; margin-top: 1mm;">${t.token} #</div>
        </div>

        <!-- Patient Info -->
        <div style="margin-bottom: 2mm;">
          <div style="font-weight: bold; font-size: 11px;">${appointment.patientName}</div>
          <div style="font-size: 8px;">${appointment.phoneNumber}</div>
        </div>

        <!-- Appointment Details -->
        <div style="margin-bottom: 2mm;">
          <div><strong>${t.time}:</strong> ${appointment.appointmentTime}</div>
          <div><strong>${t.date}:</strong> ${format(appointment.appointmentDate, 'dd/MM/yyyy')}</div>
          <div><strong>${t.service}:</strong></div>
          <div style="font-size: 9px; margin-left: 2mm;">${appointment.serviceType}</div>
        </div>

        <!-- QR Code Placeholder -->
        <div style="text-align: center; margin-bottom: 2mm;">
          <div style="
            width: 20mm;
            height: 20mm;
            border: 1px solid #000;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 6px;
          ">
            QR CODE
          </div>
        </div>

        <!-- Confirmation Number -->
        <div style="text-align: center; margin-bottom: 2mm;">
          <div style="font-size: 8px;">${t.confirmation}:</div>
          <div style="font-weight: bold; font-family: monospace;">${appointment.confirmationNumber}</div>
        </div>

        <!-- Status -->
        <div style="text-align: center; margin-bottom: 2mm;">
          <div style="
            background-color: ${appointment.status === 'confirmed' ? '#d4edda' : '#fff3cd'};
            border: 1px solid ${appointment.status === 'confirmed' ? '#28a745' : '#ffc107'};
            padding: 1mm;
            font-size: 8px;
            font-weight: bold;
          ">
            ${appointment.status.toUpperCase()}
          </div>
        </div>

        <!-- Instructions -->
        <div style="border-top: 1px solid #000; padding-top: 1mm; font-size: 7px; text-align: center;">
          ${t.instructions}
        </div>

        <!-- Footer -->
        <div style="text-align: center; margin-top: 2mm; font-size: 6px; color: #666;">
          ${format(new Date(), 'dd/MM/yyyy HH:mm')}
        </div>
      </div>
    `;
  };

  const handlePrintTokens = async (appointmentIds: string[]) => {
    setIsPrinting(true);

    try {
      const appointmentsToPrint = sortedAppointments.filter(apt =>
        appointmentIds.includes(apt.id)
      );

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Unable to open print window');
      }

      const tokenHTML = appointmentsToPrint
        .map((apt, index) => generateTokenHTML(apt, index + 1))
        .join('');

      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>${t.queueTokens}</title>
          <style>
            @page {
              margin: 5mm;
              size: A4;
            }
            body {
              margin: 0;
              padding: 0;
              font-family: monospace;
            }
            .tokens-container {
              display: flex;
              flex-wrap: wrap;
              justify-content: flex-start;
            }
            @media print {
              .token {
                page-break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>
          <div class="tokens-container">
            ${tokenHTML}
          </div>
        </body>
        </html>
      `;

      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();

      printWindow.onafterprint = () => {
        printWindow.close();
        onTokensPrinted(appointmentsToPrint.length);
      };

      setTimeout(() => {
        if (printWindow && !printWindow.closed) {
          printWindow.close();
        }
        setIsPrinting(false);
      }, 5000);

    } catch (error) {
      console.error('Token print error:', error);
      setIsPrinting(false);
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-6 mt-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-lg font-semibold text-gray-900">
          🎫 {t.queueTokens}
        </h4>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕ {t.close}
        </button>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleSelectAll}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            {selectedTokens.length === sortedAppointments.length ? '☑️' : '☐'} {t.selectAll}
          </button>
          <span className="text-sm text-gray-600">
            {selectedTokens.length} {t.selected}
          </span>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => handlePrintTokens(sortedAppointments.map(apt => apt.id))}
            disabled={isPrinting || sortedAppointments.length === 0}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {isPrinting ? '⏳' : '🖨️'} {t.printAll}
          </button>
          <button
            onClick={() => handlePrintTokens(selectedTokens)}
            disabled={isPrinting || selectedTokens.length === 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {isPrinting ? '⏳' : '🖨️'} {t.printSelected} ({selectedTokens.length})
          </button>
        </div>
      </div>

      {/* Token List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
        {sortedAppointments.map((apt, index) => (
          <div
            key={apt.id}
            className={`border-2 border-dashed rounded-lg p-3 cursor-pointer transition-all ${
              selectedTokens.includes(apt.id)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
            onClick={() => handleSelectToken(apt.id)}
          >
            {/* Token Header */}
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center">
                <div className="w-8 h-8 border-2 border-gray-800 rounded flex items-center justify-center font-bold">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <span className="ml-2 text-xs text-gray-600">{t.token}</span>
              </div>
              <div className="text-lg">
                {selectedTokens.includes(apt.id) ? '☑️' : '☐'}
              </div>
            </div>

            {/* Patient Info */}
            <div className="mb-2">
              <div className="font-semibold text-sm truncate">{apt.patientName}</div>
              <div className="text-xs text-gray-600">{apt.phoneNumber}</div>
            </div>

            {/* Appointment Details */}
            <div className="text-xs space-y-1">
              <div><strong>{t.time}:</strong> {apt.appointmentTime}</div>
              <div><strong>{t.service}:</strong></div>
              <div className="text-gray-600 truncate ml-2">{apt.serviceType}</div>
              <div><strong>{t.confirmation}:</strong> {apt.confirmationNumber}</div>
            </div>

            {/* Status */}
            <div className="mt-2">
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                apt.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                apt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {apt.status.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {sortedAppointments.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🎫</div>
          <div>No appointments to print tokens for</div>
        </div>
      )}
    </div>
  );
};

export default QueueTokens;