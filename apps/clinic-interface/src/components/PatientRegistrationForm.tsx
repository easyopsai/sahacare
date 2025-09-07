import React, { useState, useEffect } from 'react';
import { Save, User, Phone, MapPin, Heart, AlertCircle, CheckCircle } from 'lucide-react';
import FormValidator, { patientFormFields, ValidationErrors } from '../utils/validation';
import localStorage from '../utils/localStorage';
import { patientsAPI, CreatePatientRequest } from '../api/patients';

interface Region {
  id: string;
  name: string;
  code: string;
}

interface Department {
  id: string;
  regionId: string;
  name: string;
  code: string;
}

interface PatientRegistrationFormProps {
  onSuccess?: (patientId: string) => void;
  onCancel?: () => void;
  initialData?: Partial<CreatePatientRequest>;
  formId?: string;
}

const PatientRegistrationForm: React.FC<PatientRegistrationFormProps> = ({
  onSuccess,
  onCancel,
  initialData = {},
  formId = 'patient-registration'
}) => {
  // Form state
  const [formData, setFormData] = useState<Partial<CreatePatientRequest>>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'M',
    phone: '',
    emergencyContact: '',
    regionId: '',
    departmentId: '',
    address: '',
    profession: '',
    insuranceNumber: '',
    insuranceProvider: '',
    preferredLanguage: 'french',
    medicalHistory: '',
    allergies: '',
    clinicId: localStorage.getUserPreferences().defaultClinicId || '',
    ...initialData
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  // Data for dropdowns
  const [regions, setRegions] = useState<Region[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [filteredDepartments, setFilteredDepartments] = useState<Department[]>([]);

  // Form validator
  const validator = new FormValidator(patientFormFields);

  useEffect(() => {
    // Load saved form data
    const savedData = localStorage.getFormData(formId);
    if (savedData && Object.keys(initialData).length === 0) {
      setFormData(prev => ({ ...prev, ...savedData }));
    }

    // Load Niger regions and departments data
    loadRegionsAndDepartments();
  }, [formId, initialData]);

  useEffect(() => {
    // Filter departments based on selected region
    if (formData.regionId) {
      const filtered = departments.filter(dept => dept.regionId === formData.regionId);
      setFilteredDepartments(filtered);
      
      // Clear department if it doesn't belong to selected region
      if (formData.departmentId && !filtered.find(d => d.id === formData.departmentId)) {
        setFormData(prev => ({ ...prev, departmentId: '' }));
      }
    } else {
      setFilteredDepartments([]);
      setFormData(prev => ({ ...prev, departmentId: '' }));
    }
  }, [formData.regionId, departments]);

  useEffect(() => {
    // Auto-save form data every 30 seconds
    const autoSaveInterval = setInterval(() => {
      if (Object.keys(formData).length > 0) {
        localStorage.saveFormData(formId, formData);
      }
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [formData, formId]);

  const loadRegionsAndDepartments = () => {
    // Mock data - in real app, load from API
    const mockRegions: Region[] = [
      { id: '1', name: 'Niamey', code: 'NIA' },
      { id: '2', name: 'Agadez', code: 'AGZ' },
      { id: '3', name: 'Diffa', code: 'DIF' },
      { id: '4', name: 'Dosso', code: 'DOS' },
      { id: '5', name: 'Maradi', code: 'MAR' },
      { id: '6', name: 'Tahoua', code: 'TAH' },
      { id: '7', name: 'Tillabéri', code: 'TIL' },
      { id: '8', name: 'Zinder', code: 'ZIN' }
    ];

    const mockDepartments: Department[] = [
      { id: '1', regionId: '1', name: 'Niamey I', code: 'NIA1' },
      { id: '2', regionId: '1', name: 'Niamey II', code: 'NIA2' },
      { id: '3', regionId: '2', name: 'Agadez', code: 'AGZ1' },
      { id: '4', regionId: '3', name: 'Diffa', code: 'DIF1' },
      { id: '5', regionId: '4', name: 'Dosso', code: 'DOS1' },
      { id: '6', regionId: '5', name: 'Maradi', code: 'MAR1' },
      { id: '7', regionId: '6', name: 'Tahoua', code: 'TAH1' },
      { id: '8', regionId: '7', name: 'Tillabéri', code: 'TIL1' },
      { id: '9', regionId: '8', name: 'Zinder', code: 'ZIN1' }
    ];

    setRegions(mockRegions);
    setDepartments(mockDepartments);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateCurrentStep = (): boolean => {
    const stepFields = getStepFields(currentStep);
    const stepData = Object.fromEntries(
      stepFields.map(field => [field, formData[field as keyof CreatePatientRequest]])
    );
    
    const stepValidator = new FormValidator(
      patientFormFields.filter(f => stepFields.includes(f.name))
    );
    
    const stepErrors = stepValidator.validate(stepData);
    setErrors(stepErrors);
    
    return Object.keys(stepErrors).length === 0;
  };

  const getStepFields = (step: number): string[] => {
    switch (step) {
      case 1:
        return ['firstName', 'lastName', 'dateOfBirth', 'gender'];
      case 2:
        return ['phone', 'emergencyContact', 'regionId', 'departmentId', 'address'];
      case 3:
        return ['profession', 'insuranceNumber', 'insuranceProvider', 'preferredLanguage'];
      case 4:
        return ['medicalHistory', 'allergies'];
      default:
        return [];
    }
  };

  const nextStep = () => {
    if (validateCurrentStep() && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const allErrors = validator.validate(formData);
    setErrors(allErrors);
    
    if (Object.keys(allErrors).length > 0) {
      // Go to the first step with errors
      for (let step = 1; step <= 4; step++) {
        const stepFields = getStepFields(step);
        if (stepFields.some(field => allErrors[field])) {
          setCurrentStep(step);
          break;
        }
      }
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Add to offline queue if offline
      if (!navigator.onLine) {
        localStorage.addToOfflineQueue({
          type: 'CREATE',
          entity: 'patient',
          data: formData
        });
        setShowSuccess(true);
        setTimeout(() => {
          localStorage.clearFormData(formId);
          onSuccess?.('offline-' + Date.now());
        }, 2000);
        return;
      }

      // Submit to API
      const patient = await patientsAPI.createPatient(formData as CreatePatientRequest);
      
      // Save to local storage
      localStorage.savePatient(patient);
      localStorage.clearFormData(formId);
      
      setShowSuccess(true);
      
      setTimeout(() => {
        onSuccess?.(patient.id);
      }, 2000);
      
    } catch (error) {
      console.error('Error creating patient:', error);
      
      // Add to offline queue as fallback
      localStorage.addToOfflineQueue({
        type: 'CREATE',
        entity: 'patient',
        data: formData
      });
      
      alert('Erreur lors de l\'enregistrement. Les données ont été sauvegardées localement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
            step <= currentStep ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
          }`}>
            {step}
          </div>
          {step < 4 && (
            <div className={`w-16 h-1 ${
              step < currentStep ? 'bg-blue-500' : 'bg-gray-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <User className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Informations personnelles</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Prénom *
          </label>
          <input
            type="text"
            value={formData.firstName || ''}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.firstName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Entrez le prénom"
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nom de famille *
          </label>
          <input
            type="text"
            value={formData.lastName || ''}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.lastName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Entrez le nom de famille"
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date de naissance *
          </label>
          <input
            type="date"
            value={formData.dateOfBirth || ''}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.dateOfBirth && (
            <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Genre *
          </label>
          <select
            value={formData.gender || 'M'}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.gender ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="M">Masculin</option>
            <option value="F">Féminin</option>
          </select>
          {errors.gender && (
            <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <MapPin className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Contact et adresse</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Téléphone *
          </label>
          <input
            type="tel"
            value={formData.phone || ''}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+227XXXXXXXX"
          />
          {errors.phone && (
            <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contact d'urgence
          </label>
          <input
            type="tel"
            value={formData.emergencyContact || ''}
            onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.emergencyContact ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+227XXXXXXXX"
          />
          {errors.emergencyContact && (
            <p className="text-red-500 text-sm mt-1">{errors.emergencyContact}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Région *
          </label>
          <select
            value={formData.regionId || ''}
            onChange={(e) => handleInputChange('regionId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.regionId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Sélectionnez une région</option>
            {regions.map(region => (
              <option key={region.id} value={region.id}>{region.name}</option>
            ))}
          </select>
          {errors.regionId && (
            <p className="text-red-500 text-sm mt-1">{errors.regionId}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Département *
          </label>
          <select
            value={formData.departmentId || ''}
            onChange={(e) => handleInputChange('departmentId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.departmentId ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={!formData.regionId}
          >
            <option value="">Sélectionnez un département</option>
            {filteredDepartments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          {errors.departmentId && (
            <p className="text-red-500 text-sm mt-1">{errors.departmentId}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Adresse complète
        </label>
        <textarea
          value={formData.address || ''}
          onChange={(e) => handleInputChange('address', e.target.value)}
          rows={3}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.address ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Adresse complète du patient"
        />
        {errors.address && (
          <p className="text-red-500 text-sm mt-1">{errors.address}</p>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Phone className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Informations professionnelles et assurance</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Profession
          </label>
          <input
            type="text"
            value={formData.profession || ''}
            onChange={(e) => handleInputChange('profession', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.profession ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Profession du patient"
          />
          {errors.profession && (
            <p className="text-red-500 text-sm mt-1">{errors.profession}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Langue préférée *
          </label>
          <select
            value={formData.preferredLanguage || 'french'}
            onChange={(e) => handleInputChange('preferredLanguage', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.preferredLanguage ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="french">Français</option>
            <option value="hausa">Haoussa</option>
          </select>
          {errors.preferredLanguage && (
            <p className="text-red-500 text-sm mt-1">{errors.preferredLanguage}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Numéro d'assurance
          </label>
          <input
            type="text"
            value={formData.insuranceNumber || ''}
            onChange={(e) => handleInputChange('insuranceNumber', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.insuranceNumber ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Numéro d'assurance maladie"
          />
          {errors.insuranceNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.insuranceNumber}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Compagnie d'assurance
          </label>
          <input
            type="text"
            value={formData.insuranceProvider || ''}
            onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.insuranceProvider ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Nom de la compagnie d'assurance"
          />
          {errors.insuranceProvider && (
            <p className="text-red-500 text-sm mt-1">{errors.insuranceProvider}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Heart className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Informations médicales</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Antécédents médicaux
          </label>
          <textarea
            value={formData.medicalHistory || ''}
            onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.medicalHistory ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Antécédents médicaux et conditions préexistantes"
          />
          {errors.medicalHistory && (
            <p className="text-red-500 text-sm mt-1">{errors.medicalHistory}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Allergies connues
          </label>
          <textarea
            value={formData.allergies || ''}
            onChange={(e) => handleInputChange('allergies', e.target.value)}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.allergies ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Allergies médicamenteuses ou alimentaires connues"
          />
          {errors.allergies && (
            <p className="text-red-500 text-sm mt-1">{errors.allergies}</p>
          )}
        </div>
      </div>
    </div>
  );

  if (showSuccess) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Patient enregistré avec succès!
          </h2>
          <p className="text-gray-600">
            Les informations du patient ont été sauvegardées.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Enregistrement d'un nouveau patient
      </h2>

      {renderStepIndicator()}

      <form onSubmit={handleSubmit}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentStep === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-500 text-white hover:bg-gray-600'
            }`}
          >
            Précédent
          </button>

          <div className="flex gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
              >
                Suivant
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Enregistrement...' : 'Enregistrer patient'}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Form auto-save indicator */}
      <div className="text-center mt-4 text-sm text-gray-500">
        <AlertCircle className="w-4 h-4 inline mr-1" />
        Vos données sont automatiquement sauvegardées
      </div>
    </div>
  );
};

export default PatientRegistrationForm;