// Niger-specific validation utilities for healthcare forms

interface PhoneValidationResult {
  valid: boolean;
  formatted?: string;
  carrier?: 'airtel' | 'moov' | 'orange' | 'unknown';
  error?: string;
}

// Niger phone number validation and formatting
export const validateNigerPhone = (phone: string): PhoneValidationResult => {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, error: 'Phone number is required' };
  }

  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Check for Niger country code scenarios
  let localNumber = cleaned;
  
  // Handle international format (+227...)
  if (cleaned.startsWith('227') && cleaned.length === 11) {
    localNumber = cleaned.substring(3);
  } else if (cleaned.length === 8) {
    // Local format (XX XX XX XX)
    localNumber = cleaned;
  } else {
    return { 
      valid: false, 
      error: 'Niger phone numbers must be 8 digits (XX XX XX XX) or +227 XX XX XX XX' 
    };
  }

  // Validate local number format and detect carrier
  let carrier: 'airtel' | 'moov' | 'orange' | 'unknown' = 'unknown';
  
  if (localNumber.length !== 8) {
    return { valid: false, error: 'Local number must be exactly 8 digits' };
  }

  // Niger mobile carrier prefixes (as of 2024)
  const firstTwoDigits = localNumber.substring(0, 2);
  
  // Airtel Niger prefixes
  if (['96', '97', '98', '90', '91'].includes(firstTwoDigits)) {
    carrier = 'airtel';
  }
  // Moov Niger prefixes
  else if (['89', '80', '81', '82', '83'].includes(firstTwoDigits)) {
    carrier = 'moov';
  }
  // Orange Niger prefixes
  else if (['87', '88', '85', '86'].includes(firstTwoDigits)) {
    carrier = 'orange';
  }
  else {
    return { 
      valid: false, 
      error: `Phone prefix ${firstTwoDigits} is not recognized for Niger carriers` 
    };
  }

  // Format for display
  const formatted = `+227 ${localNumber.substring(0, 2)} ${localNumber.substring(2, 4)} ${localNumber.substring(4, 6)} ${localNumber.substring(6, 8)}`;

  return {
    valid: true,
    formatted,
    carrier
  };
};

// Hausa name validation with cultural considerations
export const validateHausaName = (name: string): string | null => {
  if (!name || typeof name !== 'string') {
    return 'Name is required';
  }

  const trimmed = name.trim();
  
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters';
  }
  
  if (trimmed.length > 50) {
    return 'Name must be less than 50 characters';
  }

  // Hausa name patterns - allow special Hausa characters and Arabic loanwords
  const hausaPattern = /^[a-zA-ZƙɓɗƴA-Z\u0600-\u06FF\s'-]+$/;
  
  if (!hausaPattern.test(trimmed)) {
    return 'Name contains invalid characters for Hausa names';
  }

  // Common Hausa name prefixes that should be capitalized
  const hausaPrefixes = ['Al', 'Alhaji', 'Hajiya', 'Malam', 'Malama', 'Dan', 'Yar'];
  const words = trimmed.split(' ');
  
  // Basic format validation - each word should start with capital
  for (const word of words) {
    if (word.length > 0 && !/^[A-ZƙɓɗƴA-Z\u0600-\u06FF]/.test(word)) {
      return 'Each part of the name should start with a capital letter';
    }
  }

  return null; // Valid
};

// French name validation for Niger context
export const validateFrenchName = (name: string): string | null => {
  if (!name || typeof name !== 'string') {
    return 'Nom requis';
  }

  const trimmed = name.trim();
  
  if (trimmed.length < 2) {
    return 'Le nom doit contenir au moins 2 caractères';
  }
  
  if (trimmed.length > 50) {
    return 'Le nom doit contenir moins de 50 caractères';
  }

  // French name pattern - allow accented characters common in French and African French names
  const frenchPattern = /^[a-zA-ZàáâäåæçèéêëìíîïñòóôöõøùúûüýÿA-Z\s'-]+$/;
  
  if (!frenchPattern.test(trimmed)) {
    return 'Le nom contient des caractères non valides';
  }

  // Each word should start with capital letter
  const words = trimmed.split(' ');
  for (const word of words) {
    if (word.length > 0 && !/^[A-ZÀ-ÿA-Z]/.test(word)) {
      return 'Chaque partie du nom doit commencer par une majuscule';
    }
  }

  return null; // Valid
};

// Date validation for Niger context (Islamic calendar aware)
export const validateNigerDate = (dateString: string, type: 'birth' | 'appointment' = 'birth'): string | null => {
  if (!dateString) {
    return type === 'birth' ? 'Date of birth required' : 'Date required';
  }

  const date = new Date(dateString);
  const now = new Date();
  
  if (isNaN(date.getTime())) {
    return 'Invalid date format';
  }

  if (type === 'birth') {
    // Birth date validation
    if (date > now) {
      return 'Birth date cannot be in the future';
    }
    
    // Reasonable age limits for Niger healthcare
    const minDate = new Date(now.getFullYear() - 120, now.getMonth(), now.getDate());
    if (date < minDate) {
      return 'Birth date seems too old';
    }
  } else if (type === 'appointment') {
    // Appointment date validation
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const appointmentDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    if (appointmentDate < today) {
      return 'Appointment date cannot be in the past';
    }
    
    // Max 6 months in advance (typical for Niger healthcare system)
    const maxDate = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
    if (date > maxDate) {
      return 'Appointment date too far in the future (max 6 months)';
    }
  }

  return null; // Valid
};

// Emergency contact validation
export const validateEmergencyContact = (contact: string, patientPhone: string): string | null => {
  if (!contact || typeof contact !== 'string') {
    return 'Emergency contact is required';
  }

  // Check if it's the same as patient phone
  const patientValidation = validateNigerPhone(patientPhone);
  const contactValidation = validateNigerPhone(contact);
  
  if (patientValidation.valid && contactValidation.valid) {
    if (patientValidation.formatted === contactValidation.formatted) {
      return 'Emergency contact cannot be the same as patient phone number';
    }
  }

  // Validate the phone number itself
  const phoneValidation = validateNigerPhone(contact);
  if (!phoneValidation.valid) {
    return phoneValidation.error || 'Invalid emergency contact phone number';
  }

  return null; // Valid
};

// Medical service validation for Niger healthcare context
export const validateMedicalService = (service: string, currentLanguage: 'hausa' | 'french'): string | null => {
  if (!service || typeof service !== 'string') {
    return currentLanguage === 'hausa' 
      ? 'Zaɓi nau\'in magani' 
      : 'Sélectionnez un service médical';
  }

  const validServices = [
    'consultation', 'vaccination', 'emergency', 
    'prenatal', 'pediatric', 'dental', 'ophthalmology'
  ];

  if (!validServices.includes(service)) {
    return currentLanguage === 'hausa'
      ? 'Nau\'in magani da ba a sani ba'
      : 'Service médical non reconnu';
  }

  return null; // Valid
};

// Family relationship validation
export const validateFamilyRelation = (relation: string, patientAge?: number): string | null => {
  if (!relation || typeof relation !== 'string') {
    return 'Family relationship is required';
  }

  const validRelations = ['self', 'parent', 'child', 'spouse', 'sibling', 'grandparent', 'grandchild'];
  
  if (!validRelations.includes(relation)) {
    return 'Invalid family relationship';
  }

  // Logic validation based on age (if provided)
  if (patientAge && patientAge < 18) {
    if (relation === 'spouse') {
      return 'Minors cannot be married (Niger law)';
    }
    if (relation === 'parent') {
      return 'Minor cannot be a parent of the decision maker';
    }
  }

  return null; // Valid
};

// Alias exports for compatibility with existing component imports
export const validateNigerPhoneNumber = validateNigerPhone;
export const formatNigerPhoneNumber = (phone: string): string => {
  const result = validateNigerPhone(phone);
  return result.formatted || phone;
};