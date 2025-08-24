import React, { useState, useEffect } from 'react';
import { validateNigerPhoneNumber, formatNigerPhoneNumber, validateHausaName, validateFrenchName } from '../utils/nigerValidation';

interface Patient {
  id: string;
  name: {
    hausa?: string;
    french?: string;
    preferred: 'hausa' | 'french';
  };
  phoneNumber: string;
  dateOfBirth?: Date;
  gender: 'male' | 'female';
  preferredLanguage: 'hausa' | 'french';
  culturalConsiderations?: {
    photoConsent: boolean;
    maleStaffOnly?: boolean;
    familyDecisionMaker?: string;
  };
  // Extended fields for editing
  address?: string;
  alternatePhoneNumber?: string;
  emergencyContact?: string;
  medicalNotes?: string;
}

interface PatientEditModalProps {
  patient: Patient;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedPatient: Patient) => void;
  currentLanguage: 'hausa' | 'french';
}

const translations = {
  hausa: {
    title: 'Gyara bayanin majiyyaci',
    personalInfo: 'Bayanin mutum',
    name: 'Suna',
    nameHausa: 'Suna a Hausa',
    nameFrench: 'Suna a Faranci',
    phoneNumber: 'Lambar waya',
    alternatePhone: 'Wata lambar waya',
    gender: 'Jinsi',
    male: 'Namiji',
    female: 'Mace',
    dateOfBirth: 'Ranar haihuwa',
    preferredLanguage: 'Harshen da ya so',
    hausa: 'Hausa',
    french: 'Faranci',
    address: 'Adireshi',
    emergencyContact: 'Lambar gaggawa',
    culturalInfo: 'Bayanin al\'ada',
    photoConsent: 'Yarda da daukar hoto',
    maleStaffOnly: 'Likita namiji kawai',
    familyDecisionMaker: 'Mai yanke shawara a gida',
    medicalNotes: 'Bayanin likitanci',
    save: 'Ajiye',
    cancel: 'Soke',
    saving: 'Ana ajiye...',
    errors: {
      nameRequired: 'Suna ya wajaba',
      phoneRequired: 'Lambar waya ta wajaba',
      phoneInvalid: 'Lambar waya ba ta dace ba',
      nameHausaInvalid: 'Sunan Hausa ba ya dace',
      nameFrenchInvalid: 'Sunan Faranci ba ya dace'
    }
  },
  french: {
    title: 'Modifier les informations du patient',
    personalInfo: 'Informations personnelles',
    name: 'Nom',
    nameHausa: 'Nom en Hausa',
    nameFrench: 'Nom en Français',
    phoneNumber: 'Numéro de téléphone',
    alternatePhone: 'Numéro alternatif',
    gender: 'Genre',
    male: 'Homme',
    female: 'Femme',
    dateOfBirth: 'Date de naissance',
    preferredLanguage: 'Langue préférée',
    hausa: 'Hausa',
    french: 'Français',
    address: 'Adresse',
    emergencyContact: 'Contact d\'urgence',
    culturalInfo: 'Informations culturelles',
    photoConsent: 'Consentement photo',
    maleStaffOnly: 'Personnel masculin seulement',
    familyDecisionMaker: 'Décideur familial',
    medicalNotes: 'Notes médicales',
    save: 'Enregistrer',
    cancel: 'Annuler',
    saving: 'Enregistrement...',
    errors: {
      nameRequired: 'Le nom est requis',
      phoneRequired: 'Le numéro de téléphone est requis',
      phoneInvalid: 'Numéro de téléphone invalide',
      nameHausaInvalid: 'Nom Hausa invalide',
      nameFrenchInvalid: 'Nom français invalide'
    }
  }
};

const PatientEditModal: React.FC<PatientEditModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSave,
  currentLanguage
}) => {
  const [formData, setFormData] = useState<Patient>({
    ...patient,
    name: { ...patient.name },
    culturalConsiderations: { ...patient.culturalConsiderations }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[currentLanguage];

  // Reset form data when patient changes
  useEffect(() => {
    setFormData({
      ...patient,
      name: { ...patient.name },
      culturalConsiderations: { ...patient.culturalConsiderations }
    });
    setErrors({});
  }, [patient]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Name validation
    const preferredName = formData.name[formData.name.preferred];
    if (!preferredName?.trim()) {
      newErrors.name = t.errors.nameRequired;
    }

    // Hausa name validation if provided
    if (formData.name.hausa && !validateHausaName(formData.name.hausa)) {
      newErrors.nameHausa = t.errors.nameHausaInvalid;
    }

    // French name validation if provided
    if (formData.name.french && !validateFrenchName(formData.name.french)) {
      newErrors.nameFrench = t.errors.nameFrenchInvalid;
    }

    // Phone number validation
    if (!formData.phoneNumber?.trim()) {
      newErrors.phoneNumber = t.errors.phoneRequired;
    } else if (!validateNigerPhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = t.errors.phoneInvalid;
    }

    // Alternate phone validation if provided
    if (formData.alternatePhoneNumber && !validateNigerPhoneNumber(formData.alternatePhoneNumber)) {
      newErrors.alternatePhone = t.errors.phoneInvalid;
    }

    // Emergency contact validation if provided
    if (formData.emergencyContact && !validateNigerPhoneNumber(formData.emergencyContact)) {
      newErrors.emergencyContact = t.errors.phoneInvalid;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Format phone numbers
      const updatedPatient = {
        ...formData,
        phoneNumber: formatNigerPhoneNumber(formData.phoneNumber),
        alternatePhoneNumber: formData.alternatePhoneNumber 
          ? formatNigerPhoneNumber(formData.alternatePhoneNumber)
          : undefined,
        emergencyContact: formData.emergencyContact
          ? formatNigerPhoneNumber(formData.emergencyContact)
          : undefined
      };

      await onSave(updatedPatient);
      onClose();
    } catch (error) {
      console.error('Error saving patient:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear related error
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const updateNestedFormData = (parentField: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parentField]: {
        ...prev[parentField as keyof Patient],
        [field]: value
      }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {t.title}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={t.cancel}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <span className="mr-2">👤</span>
              {t.personalInfo}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.name} *
                </label>
                <input
                  type="text"
                  value={formData.name[formData.name.preferred] || ''}
                  onChange={(e) => updateNestedFormData('name', formData.name.preferred, e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={formData.name.preferred === 'hausa' ? 'Sunan hausa' : 'Nom français'}
                />
                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
              </div>

              {/* Alternate Language Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.name.preferred === 'hausa' ? t.nameFrench : t.nameHausa}
                </label>
                <input
                  type="text"
                  value={formData.name[formData.name.preferred === 'hausa' ? 'french' : 'hausa'] || ''}
                  onChange={(e) => updateNestedFormData('name', formData.name.preferred === 'hausa' ? 'french' : 'hausa', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base ${
                    errors[formData.name.preferred === 'hausa' ? 'nameFrench' : 'nameHausa'] ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={formData.name.preferred === 'hausa' ? 'Nom en français' : 'Sunan hausa'}
                />
                {errors.nameHausa && <p className="text-red-600 text-sm mt-1">{errors.nameHausa}</p>}
                {errors.nameFrench && <p className="text-red-600 text-sm mt-1">{errors.nameFrench}</p>}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.phoneNumber} *
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => updateFormData('phoneNumber', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base ${
                    errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="+227 90 12 34 56"
                />
                {errors.phoneNumber && <p className="text-red-600 text-sm mt-1">{errors.phoneNumber}</p>}
              </div>

              {/* Alternate Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.alternatePhone}
                </label>
                <input
                  type="tel"
                  value={formData.alternatePhoneNumber || ''}
                  onChange={(e) => updateFormData('alternatePhoneNumber', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base ${
                    errors.alternatePhone ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="+227 96 78 90 12"
                />
                {errors.alternatePhone && <p className="text-red-600 text-sm mt-1">{errors.alternatePhone}</p>}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.gender} *
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => updateFormData('gender', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base"
                >
                  <option value="male">{t.male}</option>
                  <option value="female">{t.female}</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.dateOfBirth}
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
                  onChange={(e) => updateFormData('dateOfBirth', e.target.value ? new Date(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base"
                />
              </div>

              {/* Preferred Language */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.preferredLanguage} *
                </label>
                <select
                  value={formData.preferredLanguage}
                  onChange={(e) => updateFormData('preferredLanguage', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base"
                >
                  <option value="hausa">{t.hausa}</option>
                  <option value="french">{t.french}</option>
                </select>
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.address}
                </label>
                <textarea
                  value={formData.address || ''}
                  onChange={(e) => updateFormData('address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[88px] text-base resize-none"
                  rows={3}
                  placeholder={currentLanguage === 'hausa' ? 'Adireshi cikakke' : 'Adresse complète'}
                />
              </div>
            </div>
          </div>

          {/* Cultural Considerations */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🕌</span>
              {t.culturalInfo}
            </h3>
            
            <div className="space-y-4">
              {/* Photo Consent */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="photoConsent"
                  checked={formData.culturalConsiderations?.photoConsent || false}
                  onChange={(e) => updateNestedFormData('culturalConsiderations', 'photoConsent', e.target.checked)}
                  className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="photoConsent" className="text-sm font-medium text-gray-700">
                  {t.photoConsent}
                </label>
              </div>

              {/* Male Staff Only */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="maleStaffOnly"
                  checked={formData.culturalConsiderations?.maleStaffOnly || false}
                  onChange={(e) => updateNestedFormData('culturalConsiderations', 'maleStaffOnly', e.target.checked)}
                  className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="maleStaffOnly" className="text-sm font-medium text-gray-700">
                  {t.maleStaffOnly}
                </label>
              </div>

              {/* Family Decision Maker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.familyDecisionMaker}
                </label>
                <input
                  type="text"
                  value={formData.culturalConsiderations?.familyDecisionMaker || ''}
                  onChange={(e) => updateNestedFormData('culturalConsiderations', 'familyDecisionMaker', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base"
                  placeholder={currentLanguage === 'hausa' ? 'Sunan mai yanke shawara' : 'Nom du décideur'}
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🚨</span>
              {t.emergencyContact}
            </h3>
            
            <input
              type="tel"
              value={formData.emergencyContact || ''}
              onChange={(e) => updateFormData('emergencyContact', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] text-base ${
                errors.emergencyContact ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="+227 90 12 34 56"
            />
            {errors.emergencyContact && <p className="text-red-600 text-sm mt-1">{errors.emergencyContact}</p>}
          </div>

          {/* Medical Notes */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <span className="mr-2">📋</span>
              {t.medicalNotes}
            </h3>
            
            <textarea
              value={formData.medicalNotes || ''}
              onChange={(e) => updateFormData('medicalNotes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[88px] text-base resize-none"
              rows={4}
              placeholder={currentLanguage === 'hausa' ? 'Bayanin likitanci da sauransu' : 'Notes médicales et observations'}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200 min-h-[44px] min-w-[100px] disabled:opacity-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors duration-200 min-h-[44px] min-w-[100px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t.saving : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientEditModal;