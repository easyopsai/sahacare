import React, { useState } from 'react';

interface QuickAppointmentFormProps {
  selectedTime: Date;
  currentLanguage: 'hausa' | 'french';
  onSubmit: (data: { patientName: string; service: string }) => void;
  onCancel: () => void;
}

const translations = {
  hausa: {
    title: 'Aloka Sabuwa',
    patientName: 'Sunan Majiyyaci',
    patientNamePlaceholder: 'Rubuta sunan majiyyaci',
    service: 'Sabis',
    services: {
      consultation: 'Bincike',
      checkup: 'Dubare',
      vaccination: 'Allura',
      followup: 'Bibiyar',
      emergency: 'Gaggawa'
    },
    submit: 'Kirkira Aloka',
    cancel: 'Soke',
    required: 'Dole ne'
  },
  french: {
    title: 'Nouveau Rendez-vous',
    patientName: 'Nom du Patient',
    patientNamePlaceholder: 'Entrer le nom du patient',
    service: 'Service',
    services: {
      consultation: 'Consultation générale',
      checkup: 'Examen médical',
      vaccination: 'Vaccination',
      followup: 'Suivi médical',
      emergency: 'Urgence'
    },
    submit: 'Créer le Rendez-vous',
    cancel: 'Annuler',
    required: 'Requis'
  }
};

const QuickAppointmentForm: React.FC<QuickAppointmentFormProps> = ({
  selectedTime,
  currentLanguage,
  onSubmit,
  onCancel
}) => {
  const [patientName, setPatientName] = useState('');
  const [service, setService] = useState('consultation');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[currentLanguage];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Form submission started:', {
      patientName,
      service,
      selectedTime: selectedTime.toString()
    });
    
    if (!patientName.trim()) {
      console.log('Validation failed: Patient name required');
      alert(t.required);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const appointmentData = {
        patientName: patientName.trim(),
        service: t.services[service as keyof typeof t.services]
      };
      
      console.log('Submitting appointment data:', appointmentData);
      onSubmit(appointmentData);
      
      console.log('Appointment submission completed');
    } catch (error) {
      console.error('Error creating appointment:', error);
      alert('Error creating appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      <div className="bg-blue-50 border-b border-blue-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {t.title}
        </h3>
        <p className="text-sm text-gray-600">
          {selectedTime.toLocaleString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
        </p>
      </div>
      
      <div className="p-6">
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Patient Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.patientName} *
          </label>
          <input
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder={t.patientNamePlaceholder}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>

        {/* Service */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.service}
          </label>
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
            {Object.entries(t.services).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            disabled={isSubmitting || !patientName.trim()}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors shadow-sm"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{currentLanguage === 'hausa' ? 'Ana shirya...' : 'Création...'}</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <span>+</span>
                <span>{t.submit}</span>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 font-medium transition-colors border border-gray-300"
          >
            {t.cancel}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default QuickAppointmentForm;