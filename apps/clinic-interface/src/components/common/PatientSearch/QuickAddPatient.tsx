import React, { useState, useRef, useEffect } from 'react';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  lastVisitDate?: string;
  medicalRecordNumber?: string;
}

interface QuickAddPatientProps {
  onAdd: (patientData: Partial<Patient>) => Promise<void>;
  onCancel: () => void;
  currentLanguage: 'hausa' | 'french';
  appointmentContext?: {
    slotId: string;
    date: Date;
    time: string;
    serviceType: string;
  };
}

interface FormData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

const translations = {
  hausa: {
    addNewPatient: 'Ƙara Sabon Majiyyaci',
    firstName: 'Suna na farko',
    lastName: 'Sunan iyali',
    phoneNumber: 'Lambar waya',
    language: 'Harshen da ya fi so',
    hausa: 'Hausa',
    french: 'Faransa',
    add: 'Ƙara',
    cancel: 'Soke',
    adding: 'Ana ƙarawa...',
    required: 'Wajibi ne',
    invalidPhone: 'Lambar waya ba daidai ba ce',
    phonePlaceholder: '+22790123456',
    firstNamePlaceholder: 'Aisha',
    lastNamePlaceholder: 'Ibrahim',
    appointmentFor: 'Alƙawari don',
    error: 'Matsala ta faru',
    success: 'An ƙara da nasara'
  },
  french: {
    addNewPatient: 'Ajouter Nouveau Patient',
    firstName: 'Prénom',
    lastName: 'Nom de famille',
    phoneNumber: 'Numéro de téléphone',
    language: 'Langue préférée',
    hausa: 'Haoussa',
    french: 'Français',
    add: 'Ajouter',
    cancel: 'Annuler',
    adding: 'Ajout en cours...',
    required: 'Requis',
    invalidPhone: 'Numéro de téléphone invalide',
    phonePlaceholder: '+22790123456',
    firstNamePlaceholder: 'Fatima',
    lastNamePlaceholder: 'Moussa',
    appointmentFor: 'Rendez-vous pour',
    error: 'Une erreur s\'est produite',
    success: 'Ajouté avec succès'
  }
};

const QuickAddPatient: React.FC<QuickAddPatientProps> = ({
  onAdd,
  onCancel,
  currentLanguage,
  appointmentContext
}) => {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    preferredLanguage: currentLanguage
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const firstNameRef = useRef<HTMLInputElement>(null);
  const t = translations[currentLanguage];

  // Focus first input on mount
  useEffect(() => {
    firstNameRef.current?.focus();
  }, []);

  // Validate Niger phone number format
  const validatePhoneNumber = (phone: string): boolean => {
    const nigerPhoneRegex = /^\+227[0-9]{8}$/;
    return nigerPhoneRegex.test(phone.replace(/\s/g, ''));
  };

  // Format phone number as user types
  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // If starts with 227, add + prefix
    if (digits.startsWith('227') && digits.length <= 11) {
      return `+${digits}`;
    }
    
    // If starts with +227, format with spaces
    if (value.startsWith('+227') && digits.length > 3) {
      const remaining = digits.slice(3);
      if (remaining.length <= 2) return `+227 ${remaining}`;
      if (remaining.length <= 4) return `+227 ${remaining.slice(0, 2)} ${remaining.slice(2)}`;
      if (remaining.length <= 6) return `+227 ${remaining.slice(0, 2)} ${remaining.slice(2, 4)} ${remaining.slice(4)}`;
      if (remaining.length <= 8) return `+227 ${remaining.slice(0, 2)} ${remaining.slice(2, 4)} ${remaining.slice(4, 6)} ${remaining.slice(6, 8)}`;
    }
    
    // If doesn't start with +227, add it
    if (digits.length > 0 && !digits.startsWith('227')) {
      return `+227 ${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)}`.trim();
    }
    
    return value;
  };

  // Handle form input changes
  const handleInputChange = (field: keyof FormData, value: string) => {
    let processedValue = value;
    
    // Special handling for phone number
    if (field === 'phoneNumber') {
      processedValue = formatPhoneNumber(value);
    }
    
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = t.required;
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = t.required;
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = t.required;
    } else if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = t.invalidPhone;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setSubmitStatus('idle');
    
    try {
      const patientData: Partial<Patient> = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phoneNumber: formData.phoneNumber.replace(/\s/g, ''),
        preferredLanguage: formData.preferredLanguage
      };
      
      await onAdd(patientData);
      setSubmitStatus('success');
      
      // Auto-close after success
      setTimeout(() => {
        onCancel();
      }, 1500);
      
    } catch (error) {
      console.error('Quick add patient failed:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onCancel}
      />
      
      {/* Modal */}
      <div 
        className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {t.addNewPatient}
          </h2>
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded p-2 disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Appointment Context */}
        {appointmentContext && (
          <div className="px-6 py-3 bg-blue-50 border-b border-blue-100">
            <p className="text-sm text-blue-700">
              <span className="font-medium">{t.appointmentFor}:</span>{' '}
              {appointmentContext.time} - {appointmentContext.serviceType}
            </p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* First Name */}
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
              {t.firstName} <span className="text-red-500">*</span>
            </label>
            <input
              ref={firstNameRef}
              type="text"
              id="firstName"
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              placeholder={t.firstNamePlaceholder}
              disabled={isSubmitting}
              className={`
                w-full px-3 py-2 border rounded-md shadow-sm
                focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                disabled:bg-gray-100 disabled:cursor-not-allowed
                ${errors.firstName ? 'border-red-500' : 'border-gray-300'}
              `}
              autoComplete="given-name"
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
              {t.lastName} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="lastName"
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              placeholder={t.lastNamePlaceholder}
              disabled={isSubmitting}
              className={`
                w-full px-3 py-2 border rounded-md shadow-sm
                focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                disabled:bg-gray-100 disabled:cursor-not-allowed
                ${errors.lastName ? 'border-red-500' : 'border-gray-300'}
              `}
              autoComplete="family-name"
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
              {t.phoneNumber} <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              placeholder={t.phonePlaceholder}
              disabled={isSubmitting}
              className={`
                w-full px-3 py-2 border rounded-md shadow-sm font-mono
                focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                disabled:bg-gray-100 disabled:cursor-not-allowed
                ${errors.phoneNumber ? 'border-red-500' : 'border-gray-300'}
              `}
              autoComplete="tel"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              {currentLanguage === 'hausa' 
                ? 'Misali: +227 90 12 34 56'
                : 'Exemple: +227 90 12 34 56'
              }
            </p>
          </div>

          {/* Language Preference */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t.language}
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="language"
                  value="hausa"
                  checked={formData.preferredLanguage === 'hausa'}
                  onChange={(e) => handleInputChange('preferredLanguage', e.target.value as 'hausa' | 'french')}
                  disabled={isSubmitting}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">{t.hausa}</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="language"
                  value="french"
                  checked={formData.preferredLanguage === 'french'}
                  onChange={(e) => handleInputChange('preferredLanguage', e.target.value as 'hausa' | 'french')}
                  disabled={isSubmitting}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">{t.french}</span>
              </label>
            </div>
          </div>

          {/* Status Messages */}
          {submitStatus === 'success' && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-green-700 font-medium">{t.success}</p>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-700 font-medium">{t.error}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting || submitStatus === 'success'}
              className="
                flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                disabled:bg-gray-400 disabled:cursor-not-allowed
                font-medium text-sm
                transition-colors duration-200
              "
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t.adding}
                </div>
              ) : (
                t.add
              )}
            </button>

            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="
                px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300
                focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed
                font-medium text-sm
                transition-colors duration-200
              "
            >
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickAddPatient;