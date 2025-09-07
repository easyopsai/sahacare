export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  custom?: (value: any) => string | null;
}

export interface ValidationErrors {
  [field: string]: string;
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'number' | 'checkbox';
  rules: ValidationRule;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  defaultValue?: any;
}

// Niger-specific validation patterns
const NIGER_PHONE_PATTERN = /^\+227[0-9]{8}$/;
const PATIENT_NUMBER_PATTERN = /^PAT[0-9]{8}$/;
const APPOINTMENT_NUMBER_PATTERN = /^APT[0-9]{8}$/;
const PRESCRIPTION_NUMBER_PATTERN = /^RX[0-9]{8}$/;

export class FormValidator {
  private errors: ValidationErrors = {};
  private fields: { [key: string]: FormField } = {};

  constructor(fields: FormField[]) {
    fields.forEach(field => {
      this.fields[field.name] = field;
    });
  }

  validate(data: { [key: string]: any }): ValidationErrors {
    this.errors = {};

    Object.keys(this.fields).forEach(fieldName => {
      const field = this.fields[fieldName];
      const value = data[fieldName];
      
      const error = this.validateField(field, value);
      if (error) {
        this.errors[fieldName] = error;
      }
    });

    return this.errors;
  }

  validateField(field: FormField, value: any): string | null {
    const { rules } = field;

    // Required validation
    if (rules.required && (value === null || value === undefined || value === '')) {
      return `${field.label} est requis`;
    }

    // Skip other validations if field is empty and not required
    if (!value && !rules.required) {
      return null;
    }

    // String validations
    if (typeof value === 'string') {
      // Min length
      if (rules.minLength && value.length < rules.minLength) {
        return `${field.label} doit contenir au moins ${rules.minLength} caractères`;
      }

      // Max length
      if (rules.maxLength && value.length > rules.maxLength) {
        return `${field.label} ne peut pas dépasser ${rules.maxLength} caractères`;
      }

      // Pattern validation
      if (rules.pattern && !rules.pattern.test(value)) {
        return this.getPatternErrorMessage(field, rules.pattern);
      }
    }

    // Number validations
    if (typeof value === 'number' || field.type === 'number') {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (isNaN(numValue)) {
        return `${field.label} doit être un nombre valide`;
      }

      if (rules.min !== undefined && numValue < rules.min) {
        return `${field.label} doit être au moins ${rules.min}`;
      }

      if (rules.max !== undefined && numValue > rules.max) {
        return `${field.label} ne peut pas dépasser ${rules.max}`;
      }
    }

    // Date validations
    if (field.type === 'date' && value) {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return `${field.label} doit être une date valide`;
      }

      // Age validation for birth dates
      if (field.name === 'dateOfBirth') {
        const today = new Date();
        const age = today.getFullYear() - date.getFullYear();
        if (age < 0 || age > 150) {
          return 'Date de naissance invalide';
        }
        if (date > today) {
          return 'La date de naissance ne peut pas être dans le futur';
        }
      }

      // Future date validation for appointments
      if (field.name === 'appointmentDate') {
        const now = new Date();
        if (date <= now) {
          return 'La date du rendez-vous doit être dans le futur';
        }
      }
    }

    // Custom validation
    if (rules.custom) {
      const customError = rules.custom(value);
      if (customError) {
        return customError;
      }
    }

    return null;
  }

  private getPatternErrorMessage(field: FormField, pattern: RegExp): string {
    if (pattern === NIGER_PHONE_PATTERN) {
      return 'Le numéro de téléphone doit être au format +227XXXXXXXX';
    }
    if (field.type === 'email') {
      return 'Adresse email invalide';
    }
    return `Format de ${field.label.toLowerCase()} invalide`;
  }

  isValid(): boolean {
    return Object.keys(this.errors).length === 0;
  }

  getErrors(): ValidationErrors {
    return this.errors;
  }

  getError(fieldName: string): string | null {
    return this.errors[fieldName] || null;
  }

  clearErrors(): void {
    this.errors = {};
  }

  clearError(fieldName: string): void {
    delete this.errors[fieldName];
  }
}

// Predefined validation rules for common fields
export const commonValidationRules = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-ZÀ-ÿ\s\-']+$/
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-ZÀ-ÿ\s\-']+$/
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  phone: {
    required: true,
    pattern: NIGER_PHONE_PATTERN
  },
  dateOfBirth: {
    required: true,
    custom: (value: string) => {
      if (!value) return null;
      const date = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - date.getFullYear();
      if (age < 0) return 'Date de naissance invalide';
      if (age > 150) return 'Âge trop élevé';
      return null;
    }
  },
  gender: {
    required: true,
    custom: (value: string) => {
      if (!['M', 'F'].includes(value)) {
        return 'Veuillez sélectionner un genre valide';
      }
      return null;
    }
  },
  patientNumber: {
    pattern: PATIENT_NUMBER_PATTERN
  },
  appointmentNumber: {
    pattern: APPOINTMENT_NUMBER_PATTERN
  },
  prescriptionNumber: {
    pattern: PRESCRIPTION_NUMBER_PATTERN
  },
  address: {
    maxLength: 500
  },
  profession: {
    maxLength: 100
  },
  insuranceNumber: {
    maxLength: 50
  },
  medicalHistory: {
    maxLength: 2000
  },
  allergies: {
    maxLength: 1000
  },
  diagnosis: {
    required: true,
    minLength: 5,
    maxLength: 2000
  },
  dosage: {
    required: true,
    maxLength: 100
  },
  frequency: {
    required: true,
    maxLength: 100
  },
  duration: {
    required: true,
    maxLength: 100
  },
  quantity: {
    required: true,
    min: 1,
    max: 10000
  },
  price: {
    required: true,
    min: 0,
    max: 10000000 // 10M CFA francs
  }
};

// Form field definitions for common forms
export const patientFormFields: FormField[] = [
  {
    name: 'firstName',
    label: 'Prénom',
    type: 'text',
    rules: commonValidationRules.firstName,
    placeholder: 'Entrez le prénom'
  },
  {
    name: 'lastName',
    label: 'Nom de famille',
    type: 'text',
    rules: commonValidationRules.lastName,
    placeholder: 'Entrez le nom de famille'
  },
  {
    name: 'dateOfBirth',
    label: 'Date de naissance',
    type: 'date',
    rules: commonValidationRules.dateOfBirth
  },
  {
    name: 'gender',
    label: 'Genre',
    type: 'select',
    rules: commonValidationRules.gender,
    options: [
      { value: 'M', label: 'Masculin' },
      { value: 'F', label: 'Féminin' }
    ]
  },
  {
    name: 'phone',
    label: 'Téléphone',
    type: 'tel',
    rules: commonValidationRules.phone,
    placeholder: '+227XXXXXXXX'
  },
  {
    name: 'emergencyContact',
    label: 'Contact d\'urgence',
    type: 'tel',
    rules: { ...commonValidationRules.phone, required: false },
    placeholder: '+227XXXXXXXX'
  },
  {
    name: 'address',
    label: 'Adresse',
    type: 'textarea',
    rules: commonValidationRules.address,
    placeholder: 'Adresse complète'
  },
  {
    name: 'profession',
    label: 'Profession',
    type: 'text',
    rules: commonValidationRules.profession,
    placeholder: 'Profession du patient'
  },
  {
    name: 'insuranceNumber',
    label: 'Numéro d\'assurance',
    type: 'text',
    rules: commonValidationRules.insuranceNumber,
    placeholder: 'Numéro d\'assurance maladie'
  },
  {
    name: 'preferredLanguage',
    label: 'Langue préférée',
    type: 'select',
    rules: { required: true },
    options: [
      { value: 'french', label: 'Français' },
      { value: 'hausa', label: 'Haoussa' }
    ],
    defaultValue: 'french'
  },
  {
    name: 'medicalHistory',
    label: 'Antécédents médicaux',
    type: 'textarea',
    rules: commonValidationRules.medicalHistory,
    placeholder: 'Antécédents médicaux et conditions préexistantes'
  },
  {
    name: 'allergies',
    label: 'Allergies',
    type: 'textarea',
    rules: commonValidationRules.allergies,
    placeholder: 'Allergies connues'
  }
];

export const appointmentFormFields: FormField[] = [
  {
    name: 'patientId',
    label: 'Patient',
    type: 'select',
    rules: { required: true },
    options: [] // To be populated dynamically
  },
  {
    name: 'doctorId',
    label: 'Médecin',
    type: 'select',
    rules: { required: true },
    options: [] // To be populated dynamically
  },
  {
    name: 'serviceId',
    label: 'Service',
    type: 'select',
    rules: { required: true },
    options: [] // To be populated dynamically
  },
  {
    name: 'appointmentDate',
    label: 'Date et heure',
    type: 'date',
    rules: {
      required: true,
      custom: (value: string) => {
        if (!value) return null;
        const date = new Date(value);
        const now = new Date();
        if (date <= now) {
          return 'La date du rendez-vous doit être dans le futur';
        }
        return null;
      }
    }
  },
  {
    name: 'priority',
    label: 'Priorité',
    type: 'select',
    rules: { required: true },
    options: [
      { value: 'low', label: 'Faible' },
      { value: 'normal', label: 'Normale' },
      { value: 'high', label: 'Élevée' },
      { value: 'urgent', label: 'Urgente' }
    ],
    defaultValue: 'normal'
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea',
    rules: { maxLength: 1000 },
    placeholder: 'Notes additionnelles pour le rendez-vous'
  }
];

// Utility functions for validation
export const validateNigerPhone = (phone: string): boolean => {
  return NIGER_PHONE_PATTERN.test(phone);
};

export const validatePatientNumber = (patientNumber: string): boolean => {
  return PATIENT_NUMBER_PATTERN.test(patientNumber);
};

export const validateAge = (dateOfBirth: string): number | null => {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  
  if (isNaN(birthDate.getTime()) || birthDate > today) {
    return null;
  }
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age >= 0 ? age : null;
};

export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  
  // If starts with 227, add + prefix
  if (digits.startsWith('227') && digits.length === 11) {
    return `+${digits}`;
  }
  
  // If starts with country code without +
  if (digits.length === 8) {
    return `+227${digits}`;
  }
  
  return phone; // Return as-is if doesn't match expected patterns
};

export default FormValidator;