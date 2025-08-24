/**
 * Language constants for SahaCare Niger Healthcare Platform.
 * 
 * Defines supported languages, localization keys, and cultural context
 * for Niger's bilingual healthcare communications (Hausa and French).
 * 
 * @fileoverview Language constants and types for Niger bilingual healthcare
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger official language requirements and cultural respect
 */

/**
 * Supported languages in Niger healthcare system.
 * 
 * Based on Niger's linguistic landscape:
 * - French: Official language, used in formal healthcare documentation
 * - Hausa: Lingua franca, preferred by majority for healthcare communication
 */
export const SUPPORTED_LANGUAGES = ['hausa', 'french'] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

/**
 * Default language for different contexts.
 */
export const DEFAULT_LANGUAGES = {
  /** Default for patient communication (lingua franca) */
  PATIENT_COMMUNICATION: 'hausa' as SupportedLanguage,
  
  /** Default for official documentation (government requirement) */
  OFFICIAL_DOCUMENTATION: 'french' as SupportedLanguage,
  
  /** Default for clinic staff interface */
  CLINIC_INTERFACE: 'french' as SupportedLanguage,
  
  /** Default for system messages */
  SYSTEM_MESSAGES: 'french' as SupportedLanguage
} as const;

/**
 * Language metadata for proper handling and display.
 */
export const LANGUAGE_METADATA = {
  hausa: {
    name: 'Hausa',
    nativeName: 'Hausa',
    direction: 'ltr',
    fontFamily: 'Noto Sans, Arial Unicode MS, sans-serif',
    region: 'niger-west-africa',
    speakers: 14000000, // Approximate speakers in Niger
    culturalContext: 'primary-communication',
    medicalTerminologyLevel: 'vernacular',
    smsCharacterSet: 'gsm-7bit-extended',
    maxSmsLength: 160
  },
  french: {
    name: 'French',
    nativeName: 'Français',
    direction: 'ltr',
    fontFamily: 'Segoe UI, Open Sans, sans-serif',
    region: 'francophone-africa',
    speakers: 8000000, // Approximate French speakers in Niger
    culturalContext: 'official-formal',
    medicalTerminologyLevel: 'technical-professional',
    smsCharacterSet: 'gsm-7bit',
    maxSmsLength: 160
  }
} as const;

/**
 * Cultural greeting patterns for healthcare communications.
 */
export const CULTURAL_GREETINGS = {
  hausa: {
    morning: 'Ina kwana?', // How was your night?
    general: 'Sannu', // Hello/Peace
    healthcare: 'Sannu da zuwa', // Welcome (healthcare context)
    farewell: 'Allah ya ba ku lafiya', // May Allah give you health
    appointment: 'Barka da safe', // Good morning (appointment context)
    emergency: 'Sannu da gaggawa' // Urgent greeting
  },
  french: {
    morning: 'Bonjour',
    general: 'Bonjour',
    healthcare: 'Bonjour et bienvenue',
    farewell: 'Bonne santé',
    appointment: 'Bonjour pour votre rendez-vous',
    emergency: 'Urgent'
  }
} as const;

/**
 * Medical terminology preference by language.
 */
export const MEDICAL_TERMINOLOGY = {
  hausa: {
    appointment: 'alka\'wari',
    doctor: 'likita',
    clinic: 'asibitin',
    medicine: 'magani',
    health: 'lafiya',
    patient: 'majiyyaci',
    payment: 'biyan kuɗi',
    confirmation: 'tabbatarwa'
  },
  french: {
    appointment: 'rendez-vous',
    doctor: 'médecin',
    clinic: 'clinique',
    medicine: 'médicament',
    health: 'santé',
    patient: 'patient',
    payment: 'paiement',
    confirmation: 'confirmation'
  }
} as const;

/**
 * Language detection patterns for automatic language identification.
 */
export const LANGUAGE_DETECTION_PATTERNS = {
  hausa: [
    // Common Hausa words and patterns
    /\b(sannu|lafiya|likita|asibitin|magani|alka\'wari)\b/i,
    /\b(ina|yaya|wane|wace|me|da|ga|daga)\b/i,
    // Hausa greeting patterns
    /ina\s+(kwana|safe|yini)/i,
    // Common Hausa healthcare terms
    /\b(majiyyaci|tabbatarwa|biyan\s+kuɗi)\b/i
  ],
  french: [
    // Common French words and patterns
    /\b(bonjour|bonsoir|santé|médecin|clinique|rendez-vous)\b/i,
    /\b(le|la|les|un|une|des|du|de|à|avec|pour)\b/i,
    // French healthcare terms
    /\b(patient|paiement|confirmation|médicament)\b/i,
    // French question patterns
    /\b(comment|quand|où|pourquoi|est-ce|qu\'est)\b/i
  ]
} as const;

/**
 * SMS character optimization for different languages.
 */
export const SMS_OPTIMIZATION = {
  hausa: {
    // Common abbreviations to save SMS characters
    abbreviations: {
      'sannu da zuwa': 'sannu',
      'Allah ya ba ku lafiya': 'lafiya',
      'alka\'wari': 'alka',
      'tabbatarwa': 'tabbata'
    },
    // Character substitutions for GSM 7-bit compatibility
    characterSubstitutions: {
      'ɓ': 'b', 'ɗ': 'd', 'ƙ': 'k', 'ɲ': 'n', 'ƴ': 'y'
    },
    optimalLength: 140 // Leave space for cultural context
  },
  french: {
    abbreviations: {
      'rendez-vous': 'RDV',
      'confirmation': 'confirm.',
      'paiement': 'pmt',
      'médicament': 'médic.'
    },
    characterSubstitutions: {
      'à': 'a', 'é': 'e', 'è': 'e', 'ç': 'c', 'ù': 'u'
    },
    optimalLength: 150
  }
} as const;

/**
 * Language utility functions.
 */
export const LanguageUtils = {
  /**
   * Detects language from text content.
   * 
   * @param text - Text to analyze for language detection
   * @returns Detected language or default if uncertain
   */
  detectLanguage(text: string): SupportedLanguage {
    const hausaScore = LANGUAGE_DETECTION_PATTERNS.hausa
      .reduce((score, pattern) => score + (pattern.test(text) ? 1 : 0), 0);
    
    const frenchScore = LANGUAGE_DETECTION_PATTERNS.french
      .reduce((score, pattern) => score + (pattern.test(text) ? 1 : 0), 0);
    
    if (hausaScore > frenchScore) {
      return 'hausa';
    } else if (frenchScore > hausaScore) {
      return 'french';
    }
    
    // Default to patient communication language if uncertain
    return DEFAULT_LANGUAGES.PATIENT_COMMUNICATION;
  },

  /**
   * Validates if language is supported.
   * 
   * @param language - Language code to validate
   * @returns True if language is supported
   */
  isSupported(language: string): language is SupportedLanguage {
    return SUPPORTED_LANGUAGES.includes(language as SupportedLanguage);
  },

  /**
   * Gets appropriate greeting for context and language.
   * 
   * @param language - Language for greeting
   * @param context - Context type for appropriate greeting
   * @returns Culturally appropriate greeting
   */
  getGreeting(
    language: SupportedLanguage, 
    context: keyof typeof CULTURAL_GREETINGS['hausa'] = 'general'
  ): string {
    return CULTURAL_GREETINGS[language][context];
  },

  /**
   * Gets medical term in specified language.
   * 
   * @param term - Medical term key
   * @param language - Target language
   * @returns Localized medical term
   */
  getMedicalTerm(
    term: keyof typeof MEDICAL_TERMINOLOGY['hausa'], 
    language: SupportedLanguage
  ): string {
    return MEDICAL_TERMINOLOGY[language][term] || term;
  },

  /**
   * Optimizes text for SMS delivery in specified language.
   * 
   * @param text - Original text to optimize
   * @param language - Language for optimization rules
   * @returns SMS-optimized text
   */
  optimizeForSMS(text: string, language: SupportedLanguage): string {
    let optimized = text;
    const config = SMS_OPTIMIZATION[language];
    
    // Apply abbreviations
    Object.entries(config.abbreviations).forEach(([full, abbrev]) => {
      optimized = optimized.replace(new RegExp(full, 'gi'), abbrev);
    });
    
    // Apply character substitutions for GSM compatibility
    Object.entries(config.characterSubstitutions).forEach(([original, substitute]) => {
      optimized = optimized.replace(new RegExp(original, 'g'), substitute);
    });
    
    return optimized;
  }
} as const;