import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import FormField from './FormField';
import { useFormTranslation } from '../hooks/useFormTranslation';
import { validateNigerPhone, validateHausaName, validateFrenchName } from '../utils/nigerValidation';
import { getServicePrice, getServiceDisplayName, formatPrice } from '../utils/servicePricing';

interface BilingualFormProps {
  formType: 'patient-info' | 'appointment-booking' | 'payment';
  currentLanguage: 'hausa' | 'french';
  onLanguageChange: (language: 'hausa' | 'french') => void;
  onSubmit: (data: FormData) => void;
  initialData?: Partial<FormData>;
  isLoading?: boolean;
  networkStatus: 'online' | 'offline' | 'slow';
}

interface FormData {
  patientName: string;
  phoneNumber: string;
  familyRelation?: 'self' | 'parent' | 'child' | 'spouse' | 'sibling';
  preferredLanguage: 'hausa' | 'french';
  emergencyContact?: string;
  medicalService?: string;
  gender?: 'male' | 'female';
  dateOfBirth?: string;
  culturalConsiderations?: {
    photoConsent: boolean;
    maleStaffOnly: boolean;
    familyDecisionMaker?: string;
  };
}

const familyRelationships = {
  hausa: {
    self: 'Ni kaina',
    parent: 'Iyayi',
    child: 'Ɗa/Ɗiya',
    spouse: 'Miji/Mata',
    sibling: 'Ɗan\'uwa'
  },
  french: {
    self: 'Moi-même',
    parent: 'Parent',
    child: 'Enfant',
    spouse: 'Époux/Épouse',
    sibling: 'Frère/Sœur'
  }
};

const medicalServices = {
  hausa: {
    consultation: 'Dubawa',
    vaccination: 'Allurar rigakafi',
    emergency: 'Gaggawa',
    prenatal: 'Kula da mata masu ciki',
    pediatric: 'Kula da yara'
  },
  french: {
    consultation: 'Consultation générale',
    vaccination: 'Vaccination',
    emergency: 'Urgence',
    prenatal: 'Suivi prénatal',
    pediatric: 'Pédiatrie'
  }
};

const BilingualForm: React.FC<BilingualFormProps> = ({
  formType,
  currentLanguage,
  onLanguageChange,
  onSubmit,
  initialData,
  isLoading = false,
  networkStatus
}) => {
  const { t, getFieldLabel, getErrorMessage } = useFormTranslation(currentLanguage);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [selectedServicePrice, setSelectedServicePrice] = useState<number>(0);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
    trigger,
    reset
  } = useForm<FormData>({
    mode: 'onChange',
    defaultValues: {
      preferredLanguage: currentLanguage,
      familyRelation: 'self',
      culturalConsiderations: {
        photoConsent: false,
        maleStaffOnly: false
      },
      ...initialData
    }
  });

  const watchedValues = watch();
  const watchedService = watch('medicalService');
  
  // Update service price when medical service changes
  useEffect(() => {
    if (watchedService && formType === 'appointment-booking') {
      const displayName = getServiceDisplayName(watchedService, currentLanguage);
      const price = getServicePrice(displayName);
      setSelectedServicePrice(price);
    }
  }, [watchedService, currentLanguage, formType]);

  // Auto-save form data for offline resilience
  useEffect(() => {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }

    const timer = setTimeout(() => {
      if (networkStatus === 'offline' || networkStatus === 'slow') {
        localStorage.setItem(`sahacare_form_${formType}`, JSON.stringify(watchedValues));
      }
    }, 2000);

    setAutoSaveTimer(timer);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [watchedValues, formType, networkStatus]);

  // Restore form data on load
  useEffect(() => {
    const savedData = localStorage.getItem(`sahacare_form_${formType}`);
    if (savedData && !initialData) {
      try {
        const parsedData = JSON.parse(savedData);
        reset(parsedData);
      } catch (error) {
        console.error('Failed to restore form data:', error);
      }
    }
  }, [formType, initialData, reset]);

  // Language switching with form state preservation
  const handleLanguageSwitch = (newLanguage: 'hausa' | 'french') => {
    setValue('preferredLanguage', newLanguage);
    onLanguageChange(newLanguage);
    
    // Re-validate form with new language
    setTimeout(() => {
      trigger();
    }, 100);
  };

  // Custom validation functions
  const validateName = (value: string) => {
    if (!value?.trim()) {
      return getErrorMessage('required');
    }
    
    if (currentLanguage === 'hausa') {
      return validateHausaName(value) || true;
    } else {
      return validateFrenchName(value) || true;
    }
  };

  const validatePhone = (value: string) => {
    if (!value?.trim()) {
      return getErrorMessage('required');
    }
    
    const phoneValidation = validateNigerPhone(value);
    return phoneValidation.valid || phoneValidation.error;
  };

  const onFormSubmit = (data: FormData) => {
    // Clear auto-saved data on successful submit
    localStorage.removeItem(`sahacare_form_${formType}`);
    onSubmit(data);
  };

  const getFormTitle = (): string => {
    switch (formType) {
      case 'patient-info':
        return t.patientInfo;
      case 'appointment-booking':
        return t.appointmentBooking;
      case 'payment':
        return t.paymentInfo;
      default:
        return t.form;
    }
  };

  return (
    <div className="bilingual-form bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      {/* Form Header */}
      <div className="form-header mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {getFormTitle()}
          </h2>
          
          {/* Language Toggle */}
          <div className="language-switch flex bg-gray-100 rounded-lg p-1">
            <button
              type="button"
              onClick={() => handleLanguageSwitch('hausa')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                currentLanguage === 'hausa'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🇳🇪 Hausa
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('french')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                currentLanguage === 'french'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🇫🇷 Français
            </button>
          </div>
        </div>

        {/* Network Status Warning */}
        {networkStatus !== 'online' && (
          <div className={`p-3 rounded-lg mb-4 ${
            networkStatus === 'slow' ? 'bg-yellow-50 text-yellow-800' : 'bg-red-50 text-red-800'
          }`}>
            <div className="flex items-center">
              <span className="mr-2">
                {networkStatus === 'slow' ? '⚠️' : '🔴'}
              </span>
              <span className="text-sm">
                {networkStatus === 'slow'
                  ? (currentLanguage === 'hausa' 
                      ? 'Haɗin yanar gizo yana jinkiri - bayanai za su keɓe'
                      : 'Connexion lente - données sauvegardées localement'
                    )
                  : (currentLanguage === 'hausa'
                      ? 'Babu haɗin yanar gizo - bayanai za su keɓe'
                      : 'Pas de connexion - données sauvegardées localement'
                    )
                }
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {/* Patient Name */}
        <Controller
          name="patientName"
          control={control}
          rules={{ validate: validateName }}
          render={({ field }) => (
            <FormField
              label={getFieldLabel('patientName')}
              {...(errors.patientName?.message && { error: errors.patientName.message })}
              required
              currentLanguage={currentLanguage}
            >
              <input
                {...field}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={currentLanguage === 'hausa' 
                  ? 'Shigar da cikakken suna' 
                  : 'Entrez le nom complet'
                }
                autoComplete="name"
              />
            </FormField>
          )}
        />

        {/* Phone Number */}
        <Controller
          name="phoneNumber"
          control={control}
          rules={{ validate: validatePhone }}
          render={({ field }) => (
            <FormField
              label={getFieldLabel('phoneNumber')}
              {...(errors.phoneNumber?.message && { error: errors.phoneNumber.message })}
              required
              currentLanguage={currentLanguage}
            >
              <input
                {...field}
                type="tel"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+227 XX XX XX XX"
                autoComplete="tel"
                onChange={(e) => {
                  // Auto-format Niger phone numbers
                  let value = e.target.value.replace(/\D/g, '');
                  if (value.length >= 3 && !value.startsWith('227')) {
                    value = '227' + value;
                  }
                  if (value.length > 11) value = value.slice(0, 11);
                  
                  if (value.length >= 3) {
                    const formatted = '+227 ' + 
                      value.slice(3, 5) + ' ' + 
                      value.slice(5, 7) + ' ' + 
                      value.slice(7, 9) + ' ' + 
                      value.slice(9, 11);
                    field.onChange(formatted.trim());
                  } else {
                    field.onChange(e.target.value);
                  }
                }}
              />
            </FormField>
          )}
        />

        {/* Gender Selection */}
        <Controller
          name="gender"
          control={control}
          rules={{ required: getErrorMessage('required') }}
          render={({ field }) => (
            <FormField
              label={getFieldLabel('gender')}
              {...(errors.gender?.message && { error: errors.gender.message })}
              required
              currentLanguage={currentLanguage}
            >
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    {...field}
                    type="radio"
                    value="male"
                    className="text-blue-600"
                  />
                  <span className="text-lg">👨</span>
                  <span>{currentLanguage === 'hausa' ? 'Namiji' : 'Homme'}</span>
                </label>
                <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    {...field}
                    type="radio"
                    value="female"
                    className="text-blue-600"
                  />
                  <span className="text-lg">👩</span>
                  <span>{currentLanguage === 'hausa' ? 'Mace' : 'Femme'}</span>
                </label>
              </div>
            </FormField>
          )}
        />

        {/* Family Relationship */}
        {formType === 'appointment-booking' && (
          <Controller
            name="familyRelation"
            control={control}
            render={({ field }) => (
              <FormField
                label={getFieldLabel('familyRelation')}
                currentLanguage={currentLanguage}
              >
                <select
                  {...field}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {Object.entries(familyRelationships[currentLanguage]).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </FormField>
            )}
          />
        )}

        {/* Medical Service Selection */}
        {formType === 'appointment-booking' && (
          <Controller
            name="medicalService"
            control={control}
            rules={{ required: getErrorMessage('required') }}
            render={({ field }) => (
              <FormField
                label={getFieldLabel('medicalService')}
                {...(errors.medicalService?.message && { error: errors.medicalService.message })}
                required
                currentLanguage={currentLanguage}
              >
                <select
                  {...field}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">
                    {currentLanguage === 'hausa' 
                      ? 'Zaɓi nau\'in magani' 
                      : 'Choisissez le service médical'
                    }
                  </option>
                  {Object.entries(medicalServices[currentLanguage]).map(([key, label]) => {
                    const displayName = getServiceDisplayName(key, currentLanguage);
                    const price = getServicePrice(displayName);
                    return (
                      <option key={key} value={key}>
                        {label} - {formatPrice(price, currentLanguage)}
                      </option>
                    );
                  })}
                </select>
              </FormField>
            )}
          />
        )}

        {/* Service Price Display */}
        {formType === 'appointment-booking' && selectedServicePrice > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-blue-900">
                  {currentLanguage === 'hausa' ? 'Kudin Sabis' : 'Coût du Service'}
                </h4>
                <p className="text-xs text-blue-700 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Kudin da za a biya don wannan sabis' 
                    : 'Montant à payer pour ce service'
                  }
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-900">
                  {formatPrice(selectedServicePrice, currentLanguage)}
                </div>
                <div className="text-xs text-blue-600">
                  {currentLanguage === 'hausa' ? 'Ana iya biyan ta hanyar wayar hannu' : 'Paiement mobile money disponible'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cultural Considerations */}
        <div className="cultural-section">
          <button
            type="button"
            onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
            className="flex items-center justify-between w-full p-3 bg-blue-50 rounded-lg text-blue-800 hover:bg-blue-100 transition-colors"
          >
            <span className="flex items-center">
              <span className="mr-2">🕌</span>
              {currentLanguage === 'hausa' 
                ? 'Zaɓukan al\'ada da addini' 
                : 'Considérations culturelles et religieuses'
              }
            </span>
            <span className="transform transition-transform">
              {showAdvancedOptions ? '▲' : '▼'}
            </span>
          </button>

          {showAdvancedOptions && (
            <div className="mt-4 space-y-4 p-4 border border-blue-200 rounded-lg bg-blue-50">
              {/* Photo Consent */}
              <Controller
                name="culturalConsiderations.photoConsent"
                control={control}
                render={({ field }) => (
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="rounded text-blue-600"
                    />
                    <span className="text-sm">
                      📸 {currentLanguage === 'hausa'
                        ? 'Na yarda a ɗauki hotona don fayilina'
                        : 'J\'accepte que ma photo soit prise pour mon dossier'
                      }
                    </span>
                  </label>
                )}
              />

              {/* Male Staff Only */}
              {watchedValues.gender === 'female' && (
                <Controller
                  name="culturalConsiderations.maleStaffOnly"
                  control={control}
                  render={({ field }) => (
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="rounded text-blue-600"
                      />
                      <span className="text-sm">
                        👨‍⚕️ {currentLanguage === 'hausa'
                          ? 'Na fi son ma\'aikatan likita maza kawai'
                          : 'Je préfère être soignée par du personnel médical masculin uniquement'
                        }
                      </span>
                    </label>
                  )}
                />
              )}

              {/* Family Decision Maker */}
              {watchedValues.familyRelation !== 'self' && (
                <Controller
                  name="culturalConsiderations.familyDecisionMaker"
                  control={control}
                  render={({ field }) => (
                    <FormField
                      label={currentLanguage === 'hausa' 
                        ? 'Mai yanke shawara ga iyali' 
                        : 'Décideur familial'
                      }
                      currentLanguage={currentLanguage}
                    >
                      <input
                        {...field}
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder={currentLanguage === 'hausa'
                          ? 'Sunan wanda zai yanke shawara'
                          : 'Nom du décideur médical'
                        }
                      />
                    </FormField>
                  )}
                />
              )}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="form-actions">
          <button
            type="submit"
            disabled={!isValid || isLoading}
            className="w-full min-h-[44px] bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>
                  {currentLanguage === 'hausa' ? 'Ana aiki...' : 'En cours...'}
                </span>
              </div>
            ) : (
              <span>
                {formType === 'patient-info' && (currentLanguage === 'hausa' ? 'Ajiye bayanai' : 'Enregistrer')}
                {formType === 'appointment-booking' && (currentLanguage === 'hausa' ? 'Ajiye aloka' : 'Réserver')}
                {formType === 'payment' && (currentLanguage === 'hausa' ? 'Biya' : 'Payer')}
              </span>
            )}
          </button>

          {/* Auto-save indicator */}
          {(networkStatus === 'offline' || networkStatus === 'slow') && (
            <p className="text-xs text-gray-500 text-center mt-2">
              {currentLanguage === 'hausa'
                ? '💾 Bayanai na ajiyewa ta atomatik'
                : '💾 Données sauvegardées automatiquement'
              }
            </p>
          )}
        </div>
      </form>

      {/* Cultural Information */}
      <div className="cultural-info mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start space-x-2 text-sm text-green-800">
          <span className="text-base">ℹ️</span>
          <div>
            <p className="font-medium mb-1">
              {currentLanguage === 'hausa' 
                ? 'Bayanin muhimmanci'
                : 'Information importante'
              }
            </p>
            <p>
              {currentLanguage === 'hausa'
                ? 'Duk bayananku za su kasance a sirri kuma za a kiyaye su bisa ga dokoki na Niger da na Musulunci.'
                : 'Toutes vos informations resteront confidentielles et seront protégées selon les lois du Niger et les principes islamiques.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BilingualForm;