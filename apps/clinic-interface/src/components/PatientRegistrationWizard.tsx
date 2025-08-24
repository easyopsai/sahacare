import React, { useState, useEffect } from 'react';
import { validateNigerPhoneNumber, formatNigerPhoneNumber, validateHausaName, validateFrenchName } from '../utils/nigerValidation';

interface PatientData {
  // Personal Information
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  phoneNumber: string;
  alternatePhoneNumber?: string;
  address: string;
  quartier: string;
  city: string;
  region: string;
  
  // Identity Information
  nationalId?: string;
  birthCertificate?: string;
  
  // Cultural/Religious Information
  preferredLanguage: 'hausa' | 'french';
  religion?: 'islam' | 'christianity' | 'traditional' | 'other';
  ethnicGroup?: string;
  
  // Medical Information
  bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies: string[];
  medicalHistory: string[];
  currentMedications: string[];
  chronicConditions: string[];
  
  // Emergency Contacts
  emergencyContacts: Array<{
    name: string;
    relationship: string;
    phoneNumber: string;
    address?: string;
  }>;
  
  // Family/Proxy Information
  isMinor: boolean;
  guardianInfo?: {
    name: string;
    relationship: string;
    phoneNumber: string;
    nationalId?: string;
  };
  
  // Consent and Preferences
  consentToTreatment: boolean;
  consentToDataSharing: boolean;
  smsNotifications: boolean;
  callReminders: boolean;
  preferredContactTime: 'morning' | 'afternoon' | 'evening' | 'any';
  
  // Insurance/Payment Information
  hasInsurance: boolean;
  insuranceProvider?: string;
  insuranceNumber?: string;
  paymentPreference: 'cash' | 'mobile-money' | 'insurance';
}

interface PatientRegistrationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (patientData: PatientData) => void;
  currentLanguage: 'hausa' | 'french';
  initialData?: Partial<PatientData>;
}

const PatientRegistrationWizard: React.FC<PatientRegistrationWizardProps> = ({
  isOpen,
  onClose,
  onComplete,
  currentLanguage,
  initialData = {}
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [patientData, setPatientData] = useState<PatientData>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'male',
    phoneNumber: '',
    address: '',
    quartier: '',
    city: 'Niamey',
    region: 'Niamey',
    preferredLanguage: currentLanguage,
    allergies: [],
    medicalHistory: [],
    currentMedications: [],
    chronicConditions: [],
    emergencyContacts: [],
    isMinor: false,
    consentToTreatment: false,
    consentToDataSharing: false,
    smsNotifications: true,
    callReminders: true,
    preferredContactTime: 'any',
    hasInsurance: false,
    paymentPreference: 'mobile-money',
    ...initialData
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newAllergy, setNewAllergy] = useState('');
  const [newMedicalHistory, setNewMedicalHistory] = useState('');
  const [newMedication, setNewMedication] = useState('');

  const totalSteps = 6;

  const t = {
    hausa: {
      patientRegistration: 'Rajista Majiyyaci Sabon',
      step: 'Mataki',
      of: 'daga',
      next: 'Gaba',
      previous: 'Baya',
      complete: 'Kammala Rajista',
      cancel: 'Soke',
      required: 'Ana bukata',
      
      // Step 1: Personal Information
      personalInfo: 'Bayanan Sirri',
      firstName: 'Suna na Farko',
      lastName: 'Suna na Karshe',
      dateOfBirth: 'Ranar Haihuwa',
      gender: 'Jinsi',
      male: 'Namiji',
      female: 'Mace',
      phoneNumber: 'Lambar Waya',
      alternatePhone: 'Wata Lambar Waya',
      address: 'Adireshi',
      quartier: 'Ungwar',
      city: 'Birni',
      region: 'Jiha',
      
      // Step 2: Cultural Information  
      culturalInfo: 'Bayanan Al\'ada',
      preferredLanguage: 'Harshen da ake so',
      religion: 'Addini',
      islam: 'Musulunci',
      christianity: 'Kiristanci',
      traditional: 'Al\'adar gargajiya',
      other: 'Wani',
      ethnicGroup: 'Kabila',
      
      // Step 3: Medical Information
      medicalInfo: 'Bayanan Likitanci',
      bloodType: 'Nau\'in Jini',
      allergies: 'Abubuwan da ba\'a shan magani',
      addAllergy: 'Kara Allergy',
      medicalHistory: 'Tarihin Lafiya',
      addMedicalHistory: 'Kara Tarihin Lafiya',
      currentMedications: 'Magungunan da ake sha yanzu',
      addMedication: 'Kara Magani',
      chronicConditions: 'Cututtukan da ba sa warkarwa',
      
      // Step 4: Emergency Contacts
      emergencyContacts: 'Lambobi na Gaggawa',
      addEmergencyContact: 'Kara Lambar Gaggawa',
      contactName: 'Sunan Mai Lambar',
      relationship: 'Dangantaka',
      contactPhone: 'Lambar Waya',
      contactAddress: 'Adireshi',
      
      // Step 5: Guardian Information (for minors)
      guardianInfo: 'Bayanan Mai Kulawa',
      isMinor: 'Yaro ne/Yariya ce',
      guardianName: 'Sunan Mai Kulawa',
      guardianRelationship: 'Dangantakar Mai Kulawa',
      guardianPhone: 'Lambar Wayar Mai Kulawa',
      guardianId: 'ID na Mai Kulawa',
      
      // Step 6: Consent and Preferences
      consentPreferences: 'Izini da Zabi',
      consentToTreatment: 'Izinin magancewa',
      consentToDataSharing: 'Izinin raba bayanai',
      smsNotifications: 'Sanarwar SMS',
      callReminders: 'Tunatawar kira',
      preferredContactTime: 'Lokacin da ake so don tunawa',
      morning: 'Safe',
      afternoon: 'La\'asar',
      evening: 'Magarib',
      any: 'Kowane lokaci',
      hasInsurance: 'Ina da insurance',
      insuranceProvider: 'Mai ba da insurance',
      insuranceNumber: 'Lambar insurance',
      paymentPreference: 'Hanyar biyan kuɗi da ake so',
      cash: 'Tsabar kudi',
      mobileMoney: 'Kudin wayar hannu',
      insurance: 'Insurance',
      
      // Common relationships in Hausa
      relationships: {
        father: 'Uba',
        mother: 'Uwa',
        husband: 'Miji',
        wife: 'Mata',
        son: 'Ɗa',
        daughter: 'Diya',
        brother: 'Ɗan\'uwa namiji',
        sister: 'Yar\'uwa',
        uncle: 'Kawu',
        aunt: 'Goggo',
        cousin: 'Ɗan kawu/goggo',
        friend: 'Aboki'
      }
    },
    french: {
      patientRegistration: 'Enregistrement Nouveau Patient',
      step: 'Étape',
      of: 'sur',
      next: 'Suivant',
      previous: 'Précédent',
      complete: 'Terminer l\'enregistrement',
      cancel: 'Annuler',
      required: 'Obligatoire',
      
      // Step 1: Personal Information
      personalInfo: 'Informations Personnelles',
      firstName: 'Prénom',
      lastName: 'Nom de famille',
      dateOfBirth: 'Date de naissance',
      gender: 'Sexe',
      male: 'Homme',
      female: 'Femme',
      phoneNumber: 'Numéro de téléphone',
      alternatePhone: 'Téléphone alternatif',
      address: 'Adresse',
      quartier: 'Quartier',
      city: 'Ville',
      region: 'Région',
      
      // Step 2: Cultural Information
      culturalInfo: 'Informations Culturelles',
      preferredLanguage: 'Langue préférée',
      religion: 'Religion',
      islam: 'Islam',
      christianity: 'Christianisme',
      traditional: 'Religion traditionnelle',
      other: 'Autre',
      ethnicGroup: 'Groupe ethnique',
      
      // Step 3: Medical Information
      medicalInfo: 'Informations Médicales',
      bloodType: 'Groupe sanguin',
      allergies: 'Allergies',
      addAllergy: 'Ajouter allergie',
      medicalHistory: 'Antécédents médicaux',
      addMedicalHistory: 'Ajouter antécédent',
      currentMedications: 'Médicaments actuels',
      addMedication: 'Ajouter médicament',
      chronicConditions: 'Conditions chroniques',
      
      // Step 4: Emergency Contacts
      emergencyContacts: 'Contacts d\'Urgence',
      addEmergencyContact: 'Ajouter contact d\'urgence',
      contactName: 'Nom du contact',
      relationship: 'Relation',
      contactPhone: 'Téléphone',
      contactAddress: 'Adresse',
      
      // Step 5: Guardian Information
      guardianInfo: 'Informations Tuteur',
      isMinor: 'Est mineur',
      guardianName: 'Nom du tuteur',
      guardianRelationship: 'Relation du tuteur',
      guardianPhone: 'Téléphone du tuteur',
      guardianId: 'ID du tuteur',
      
      // Step 6: Consent and Preferences
      consentPreferences: 'Consentements et Préférences',
      consentToTreatment: 'Consentement au traitement',
      consentToDataSharing: 'Consentement au partage des données',
      smsNotifications: 'Notifications SMS',
      callReminders: 'Rappels téléphoniques',
      preferredContactTime: 'Heure préférée de contact',
      morning: 'Matin',
      afternoon: 'Après-midi',
      evening: 'Soir',
      any: 'N\'importe quand',
      hasInsurance: 'A une assurance',
      insuranceProvider: 'Fournisseur d\'assurance',
      insuranceNumber: 'Numéro d\'assurance',
      paymentPreference: 'Préférence de paiement',
      cash: 'Espèces',
      mobileMoney: 'Argent mobile',
      insurance: 'Assurance',
      
      // Common relationships in French
      relationships: {
        father: 'Père',
        mother: 'Mère',
        husband: 'Mari',
        wife: 'Épouse',
        son: 'Fils',
        daughter: 'Fille',
        brother: 'Frère',
        sister: 'Sœur',
        uncle: 'Oncle',
        aunt: 'Tante',
        cousin: 'Cousin/Cousine',
        friend: 'Ami(e)'
      }
    }
  };

  const messages = t[currentLanguage];

  // Calculate if patient is a minor based on date of birth
  useEffect(() => {
    if (patientData.dateOfBirth) {
      const birthDate = new Date(patientData.dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      const isMinor = age < 18;
      setPatientData(prev => ({ ...prev, isMinor }));
    }
  }, [patientData.dateOfBirth]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1: // Personal Information
        if (!patientData.firstName.trim()) {
          newErrors.firstName = messages.required;
        } else if (currentLanguage === 'hausa' && !validateHausaName(patientData.firstName)) {
          newErrors.firstName = 'Invalid Hausa name format';
        } else if (currentLanguage === 'french' && !validateFrenchName(patientData.firstName)) {
          newErrors.firstName = 'Invalid French name format';
        }

        if (!patientData.lastName.trim()) {
          newErrors.lastName = messages.required;
        }

        if (!patientData.dateOfBirth) {
          newErrors.dateOfBirth = messages.required;
        }

        if (!patientData.phoneNumber.trim()) {
          newErrors.phoneNumber = messages.required;
        } else if (!validateNigerPhoneNumber(patientData.phoneNumber)) {
          newErrors.phoneNumber = 'Invalid Niger phone number format';
        }

        if (!patientData.address.trim()) {
          newErrors.address = messages.required;
        }
        break;

      case 2: // Cultural Information - optional fields
        break;

      case 3: // Medical Information - optional fields
        break;

      case 4: // Emergency Contacts
        if (patientData.emergencyContacts.length === 0) {
          newErrors.emergencyContacts = 'At least one emergency contact is required';
        }
        break;

      case 5: // Guardian Information
        if (patientData.isMinor) {
          if (!patientData.guardianInfo?.name?.trim()) {
            newErrors.guardianName = messages.required;
          }
          if (!patientData.guardianInfo?.phoneNumber?.trim()) {
            newErrors.guardianPhone = messages.required;
          }
        }
        break;

      case 6: // Consent
        if (!patientData.consentToTreatment) {
          newErrors.consentToTreatment = 'Consent to treatment is required';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        onComplete(patientData);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updatePatientData = (field: keyof PatientData, value: any) => {
    setPatientData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addToArray = (field: keyof PatientData, value: string) => {
    if (value.trim()) {
      const currentArray = (patientData[field] as string[]) || [];
      updatePatientData(field, [...currentArray, value.trim()]);
      
      // Clear the input
      switch (field) {
        case 'allergies':
          setNewAllergy('');
          break;
        case 'medicalHistory':
          setNewMedicalHistory('');
          break;
        case 'currentMedications':
          setNewMedication('');
          break;
      }
    }
  };

  const removeFromArray = (field: keyof PatientData, index: number) => {
    const currentArray = (patientData[field] as string[]) || [];
    updatePatientData(field, currentArray.filter((_, i) => i !== index));
  };

  const addEmergencyContact = () => {
    const newContact = {
      name: '',
      relationship: '',
      phoneNumber: '',
      address: ''
    };
    updatePatientData('emergencyContacts', [...patientData.emergencyContacts, newContact]);
  };

  const updateEmergencyContact = (index: number, field: string, value: string) => {
    const updatedContacts = [...patientData.emergencyContacts];
    updatedContacts[index] = { ...updatedContacts[index], [field]: value };
    updatePatientData('emergencyContacts', updatedContacts);
  };

  const removeEmergencyContact = (index: number) => {
    updatePatientData('emergencyContacts', patientData.emergencyContacts.filter((_, i) => i !== index));
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">{messages.patientRegistration}</h2>
              <p className="text-blue-100 mt-1">
                {messages.step} {currentStep} {messages.of} {totalSteps}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl"
            >
              ×
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4 bg-blue-500 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{messages.personalInfo}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.firstName} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={patientData.firstName}
                    onChange={(e) => updatePatientData('firstName', e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.firstName ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder={currentLanguage === 'hausa' ? 'Aisha' : 'Marie'}
                  />
                  {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.lastName} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={patientData.lastName}
                    onChange={(e) => updatePatientData('lastName', e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.lastName ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder={currentLanguage === 'hausa' ? 'Mamman' : 'Moussa'}
                  />
                  {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.dateOfBirth} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={patientData.dateOfBirth}
                    onChange={(e) => updatePatientData('dateOfBirth', e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.dateOfBirth ? 'border-red-300' : 'border-gray-300'
                    }`}
                    max={new Date().toISOString().split('T')[0]}
                  />
                  {errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.gender} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={patientData.gender}
                    onChange={(e) => updatePatientData('gender', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="male">{messages.male}</option>
                    <option value="female">{messages.female}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.phoneNumber} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={patientData.phoneNumber}
                    onChange={(e) => {
                      const formatted = formatNigerPhoneNumber(e.target.value);
                      updatePatientData('phoneNumber', formatted);
                    }}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="+227 90 12 34 56"
                  />
                  {errors.phoneNumber && <p className="text-red-500 text-sm mt-1">{errors.phoneNumber}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.alternatePhone}</label>
                  <input
                    type="tel"
                    value={patientData.alternatePhoneNumber || ''}
                    onChange={(e) => {
                      const formatted = formatNigerPhoneNumber(e.target.value);
                      updatePatientData('alternatePhoneNumber', formatted);
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+227 93 12 34 56"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {messages.address} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={patientData.address}
                    onChange={(e) => updatePatientData('address', e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.address ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder={currentLanguage === 'hausa' ? 'Gida 123, Titin Indépendance' : '123 Avenue de l\'Indépendance'}
                  />
                  {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.quartier}</label>
                  <input
                    type="text"
                    value={patientData.quartier}
                    onChange={(e) => updatePatientData('quartier', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={currentLanguage === 'hausa' ? 'Plateau' : 'Plateau'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.city}</label>
                  <select
                    value={patientData.city}
                    onChange={(e) => updatePatientData('city', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Niamey">Niamey</option>
                    <option value="Zinder">Zinder</option>
                    <option value="Maradi">Maradi</option>
                    <option value="Tahoua">Tahoua</option>
                    <option value="Agadez">Agadez</option>
                    <option value="Dosso">Dosso</option>
                    <option value="Diffa">Diffa</option>
                    <option value="Tillabéri">Tillabéri</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Cultural Information */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{messages.culturalInfo}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.preferredLanguage}</label>
                  <select
                    value={patientData.preferredLanguage}
                    onChange={(e) => updatePatientData('preferredLanguage', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="hausa">Hausa</option>
                    <option value="french">Français</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.religion}</label>
                  <select
                    value={patientData.religion || ''}
                    onChange={(e) => updatePatientData('religion', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{currentLanguage === 'hausa' ? 'Zaɓi...' : 'Choisir...'}</option>
                    <option value="islam">{messages.islam}</option>
                    <option value="christianity">{messages.christianity}</option>
                    <option value="traditional">{messages.traditional}</option>
                    <option value="other">{messages.other}</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.ethnicGroup}</label>
                  <input
                    type="text"
                    value={patientData.ethnicGroup || ''}
                    onChange={(e) => updatePatientData('ethnicGroup', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={currentLanguage === 'hausa' ? 'Hausa, Zarma, Fulani, da sauransu' : 'Hausa, Zarma, Peul, etc.'}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Medical Information */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{messages.medicalInfo}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.bloodType}</label>
                  <select
                    value={patientData.bloodType || ''}
                    onChange={(e) => updatePatientData('bloodType', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{currentLanguage === 'hausa' ? 'Ba a sani ba' : 'Inconnu'}</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              {/* Allergies */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{messages.allergies}</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={currentLanguage === 'hausa' ? 'Rubuta allergy' : 'Saisir allergie'}
                    onKeyPress={(e) => e.key === 'Enter' && addToArray('allergies', newAllergy)}
                  />
                  <button
                    type="button"
                    onClick={() => addToArray('allergies', newAllergy)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {messages.addAllergy}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patientData.allergies.map((allergy, index) => (
                    <span
                      key={index}
                      className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm flex items-center"
                    >
                      {allergy}
                      <button
                        onClick={() => removeFromArray('allergies', index)}
                        className="ml-2 text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Medical History */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{messages.medicalHistory}</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newMedicalHistory}
                    onChange={(e) => setNewMedicalHistory(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={currentLanguage === 'hausa' ? 'Rubuta tarihin lafiya' : 'Saisir antécédent médical'}
                    onKeyPress={(e) => e.key === 'Enter' && addToArray('medicalHistory', newMedicalHistory)}
                  />
                  <button
                    type="button"
                    onClick={() => addToArray('medicalHistory', newMedicalHistory)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {messages.addMedicalHistory}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patientData.medicalHistory.map((item, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                    >
                      {item}
                      <button
                        onClick={() => removeFromArray('medicalHistory', index)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Current Medications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{messages.currentMedications}</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newMedication}
                    onChange={(e) => setNewMedication(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={currentLanguage === 'hausa' ? 'Rubuta magani' : 'Saisir médicament'}
                    onKeyPress={(e) => e.key === 'Enter' && addToArray('currentMedications', newMedication)}
                  />
                  <button
                    type="button"
                    onClick={() => addToArray('currentMedications', newMedication)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {messages.addMedication}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patientData.currentMedications.map((medication, index) => (
                    <span
                      key={index}
                      className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center"
                    >
                      {medication}
                      <button
                        onClick={() => removeFromArray('currentMedications', index)}
                        className="ml-2 text-green-600 hover:text-green-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Emergency Contacts */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800">{messages.emergencyContacts}</h3>
                <button
                  onClick={addEmergencyContact}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {messages.addEmergencyContact}
                </button>
              </div>
              
              {errors.emergencyContacts && (
                <p className="text-red-500 text-sm">{errors.emergencyContacts}</p>
              )}

              <div className="space-y-4">
                {patientData.emergencyContacts.map((contact, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-gray-700">
                        {currentLanguage === 'hausa' ? `Lambar ${index + 1}` : `Contact ${index + 1}`}
                      </h4>
                      <button
                        onClick={() => removeEmergencyContact(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {messages.contactName} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={contact.name}
                          onChange={(e) => updateEmergencyContact(index, 'name', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {messages.relationship} <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={contact.relationship}
                          onChange={(e) => updateEmergencyContact(index, 'relationship', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">{currentLanguage === 'hausa' ? 'Zaɓi...' : 'Choisir...'}</option>
                          {Object.entries(messages.relationships).map(([key, value]) => (
                            <option key={key} value={key}>{value}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {messages.contactPhone} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          value={contact.phoneNumber}
                          onChange={(e) => {
                            const formatted = formatNigerPhoneNumber(e.target.value);
                            updateEmergencyContact(index, 'phoneNumber', formatted);
                          }}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="+227 90 12 34 56"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{messages.contactAddress}</label>
                        <input
                          type="text"
                          value={contact.address || ''}
                          onChange={(e) => updateEmergencyContact(index, 'address', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Guardian Information */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{messages.guardianInfo}</h3>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isMinor"
                    checked={patientData.isMinor}
                    onChange={(e) => updatePatientData('isMinor', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <label htmlFor="isMinor" className="ml-2 text-sm font-medium text-blue-800">
                    {messages.isMinor}
                  </label>
                </div>
                <p className="text-blue-600 text-sm mt-2">
                  {currentLanguage === 'hausa' 
                    ? patientData.isMinor ? 'An gane cewa wannan yaro/yarinja ne (shekarun da bai kai 18 ba)' : 'Wannan babban mutum ne'
                    : patientData.isMinor ? 'Détecté comme mineur (moins de 18 ans)' : 'Détecté comme majeur'
                  }
                </p>
              </div>

              {patientData.isMinor && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {messages.guardianName} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={patientData.guardianInfo?.name || ''}
                      onChange={(e) => updatePatientData('guardianInfo', {
                        ...patientData.guardianInfo,
                        name: e.target.value
                      })}
                      className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.guardianName ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {errors.guardianName && <p className="text-red-500 text-sm mt-1">{errors.guardianName}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {messages.guardianRelationship}
                    </label>
                    <select
                      value={patientData.guardianInfo?.relationship || ''}
                      onChange={(e) => updatePatientData('guardianInfo', {
                        ...patientData.guardianInfo,
                        relationship: e.target.value
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">{currentLanguage === 'hausa' ? 'Zaɓi...' : 'Choisir...'}</option>
                      <option value="father">{messages.relationships.father}</option>
                      <option value="mother">{messages.relationships.mother}</option>
                      <option value="uncle">{messages.relationships.uncle}</option>
                      <option value="aunt">{messages.relationships.aunt}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {messages.guardianPhone} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={patientData.guardianInfo?.phoneNumber || ''}
                      onChange={(e) => {
                        const formatted = formatNigerPhoneNumber(e.target.value);
                        updatePatientData('guardianInfo', {
                          ...patientData.guardianInfo,
                          phoneNumber: formatted
                        });
                      }}
                      className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.guardianPhone ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="+227 90 12 34 56"
                    />
                    {errors.guardianPhone && <p className="text-red-500 text-sm mt-1">{errors.guardianPhone}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{messages.guardianId}</label>
                    <input
                      type="text"
                      value={patientData.guardianInfo?.nationalId || ''}
                      onChange={(e) => updatePatientData('guardianInfo', {
                        ...patientData.guardianInfo,
                        nationalId: e.target.value
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 6: Consent and Preferences */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">{messages.consentPreferences}</h3>
              
              {/* Consent Section */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h4 className="font-medium text-yellow-800 mb-4">
                  {currentLanguage === 'hausa' ? 'Izini da Yarjejeniya' : 'Consentements Obligatoires'}
                </h4>
                
                <div className="space-y-3">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="consentToTreatment"
                      checked={patientData.consentToTreatment}
                      onChange={(e) => updatePatientData('consentToTreatment', e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
                    />
                    <label htmlFor="consentToTreatment" className="ml-2 text-sm text-yellow-800">
                      <span className="font-medium">{messages.consentToTreatment} <span className="text-red-500">*</span></span>
                      <p className="text-xs mt-1">
                        {currentLanguage === 'hausa' 
                          ? 'Na yarda a yi mini magani kuma na fahimci haɗari da amfani'
                          : 'J\'accepte de recevoir des soins médicaux et je comprends les risques et bénéfices'
                        }
                      </p>
                    </label>
                  </div>
                  {errors.consentToTreatment && <p className="text-red-500 text-sm">{errors.consentToTreatment}</p>}

                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="consentToDataSharing"
                      checked={patientData.consentToDataSharing}
                      onChange={(e) => updatePatientData('consentToDataSharing', e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-1"
                    />
                    <label htmlFor="consentToDataSharing" className="ml-2 text-sm text-yellow-800">
                      <span className="font-medium">{messages.consentToDataSharing}</span>
                      <p className="text-xs mt-1">
                        {currentLanguage === 'hausa'
                          ? 'Na yarda a raba bayanai na don inganta kiwon lafiya' 
                          : 'J\'accepte le partage de mes données pour améliorer les soins'
                        }
                      </p>
                    </label>
                  </div>
                </div>
              </div>

              {/* Communication Preferences */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-800 mb-4">
                    {currentLanguage === 'hausa' ? 'Zaɓuɓɓukan Sadarwa' : 'Préférences de Communication'}
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="smsNotifications"
                        checked={patientData.smsNotifications}
                        onChange={(e) => updatePatientData('smsNotifications', e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <label htmlFor="smsNotifications" className="ml-2 text-sm text-gray-700">
                        {messages.smsNotifications}
                      </label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="callReminders"
                        checked={patientData.callReminders}
                        onChange={(e) => updatePatientData('callReminders', e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <label htmlFor="callReminders" className="ml-2 text-sm text-gray-700">
                        {messages.callReminders}
                      </label>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {messages.preferredContactTime}
                    </label>
                    <select
                      value={patientData.preferredContactTime}
                      onChange={(e) => updatePatientData('preferredContactTime', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="morning">{messages.morning}</option>
                      <option value="afternoon">{messages.afternoon}</option>
                      <option value="evening">{messages.evening}</option>
                      <option value="any">{messages.any}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-800 mb-4">
                    {currentLanguage === 'hausa' ? 'Bayanin Biyan Kuɗi' : 'Informations de Paiement'}
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="hasInsurance"
                        checked={patientData.hasInsurance}
                        onChange={(e) => updatePatientData('hasInsurance', e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <label htmlFor="hasInsurance" className="ml-2 text-sm text-gray-700">
                        {messages.hasInsurance}
                      </label>
                    </div>

                    {patientData.hasInsurance && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {messages.insuranceProvider}
                          </label>
                          <input
                            type="text"
                            value={patientData.insuranceProvider || ''}
                            onChange={(e) => updatePatientData('insuranceProvider', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {messages.insuranceNumber}
                          </label>
                          <input
                            type="text"
                            value={patientData.insuranceNumber || ''}
                            onChange={(e) => updatePatientData('insuranceNumber', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {messages.paymentPreference}
                      </label>
                      <select
                        value={patientData.paymentPreference}
                        onChange={(e) => updatePatientData('paymentPreference', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="mobile-money">{messages.mobileMoney}</option>
                        <option value="cash">{messages.cash}</option>
                        <option value="insurance">{messages.insurance}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-200">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              currentStep === 1
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gray-600 text-white hover:bg-gray-700'
            }`}
          >
            {messages.previous}
          </button>

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
            >
              {messages.cancel}
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              {currentStep === totalSteps ? messages.complete : messages.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientRegistrationWizard;