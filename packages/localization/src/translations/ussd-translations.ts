/**
 * USSD interface translations for Hausa and French languages.
 * 
 * Medical terminology and user interface text for Niger healthcare
 * appointment booking system with cultural optimization and Islamic
 * calendar integration for respectful healthcare communication.
 * 
 * @fileoverview USSD bilingual translations with medical terminology
 * @version 1.0.0
 * @since 2025-08-27
 * @compliance Niger healthcare communication standards, Islamic cultural respect
 * @cultural Prayer times consideration, Ramadan awareness, cultural greetings
 */

/**
 * Translation key structure for USSD interface.
 */
export interface USSDTranslationKey {
  /** French translation text */
  french: string;
  
  /** Hausa translation text */
  hausa: string;
  
  /** Character count optimization notes */
  optimization?: {
    /** Target character count for 2G networks */
    targetLength: number;
    /** Alternative shorter version if needed */
    shortVersion?: {
      french: string;
      hausa: string;
    };
  };
  
  /** Cultural context notes */
  cultural?: {
    /** Time-sensitive content (prayer times, Ramadan) */
    timeContext?: string;
    /** Respectful language requirements */
    respectLevel?: 'formal' | 'casual';
    /** Medical terminology accuracy level */
    medicalAccuracy?: 'high' | 'medium' | 'low';
  };
}

/**
 * USSD interface translations organized by menu context.
 */
export const USSD_TRANSLATIONS = {
  // Welcome and greeting messages
  welcome: {
    french: 'Bienvenue sur SahaCare',
    hausa: 'Barka da zuwa SahaCare',
    optimization: {
      targetLength: 25
    },
    cultural: {
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  // Language selection
  languageSelection: {
    french: 'Choisissez votre langue:',
    hausa: 'Zaɓi yaren da kake so:',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  languageOptions: {
    french: '1. Français\n2. Hausa',
    hausa: '1. Français\n2. Hausa',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  // Main menu options
  mainMenuTitle: {
    french: 'Menu Principal',
    hausa: 'Babban Menu',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  bookAppointment: {
    french: 'Prendre rendez-vous',
    hausa: 'Yi alƙawari',
    optimization: {
      targetLength: 20
    },
    cultural: {
      medicalAccuracy: 'high' as const
    }
  } as USSDTranslationKey,

  manageAppointments: {
    french: 'Gérer rendez-vous',
    hausa: 'Sarrafa alkawara',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  helpSupport: {
    french: 'Aide & Support',
    hausa: 'Taimako',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  exit: {
    french: 'Quitter',
    hausa: 'Fita',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  // Patient authentication
  patientAuthTitle: {
    french: 'Connexion Patient',
    hausa: 'Shiga Majiyyaci',
    optimization: {
      targetLength: 20
    },
    cultural: {
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  existingPatient: {
    french: 'Déjà inscrit',
    hausa: 'Na riga na yi rajista',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  newPatient: {
    french: 'Nouvelle inscription',
    hausa: 'Sabon rajista',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  // Patient registration
  registrationTitle: {
    french: 'Inscription Patient',
    hausa: 'Rajistan Majiyyaci',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  enterFirstName: {
    french: 'Entrez votre prénom:',
    hausa: 'Shigar da sunan farko:',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  enterLastName: {
    french: 'Entrez votre nom:',
    hausa: 'Shigar da sunan ƙarshe:',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  enterBirthDate: {
    french: 'Date de naissance (JJ/MM/AAAA):',
    hausa: 'Ranar haihuwa (RR/WW/SSSS):',
    optimization: {
      targetLength: 35,
      shortVersion: {
        french: 'Date naissance:',
        hausa: 'Ranar haihuwa:'
      }
    }
  } as USSDTranslationKey,

  // Healthcare services
  healthcareServices: {
    french: 'Services de Santé',
    hausa: 'Ayyukan Kiwon Lafiya',
    optimization: {
      targetLength: 25
    },
    cultural: {
      medicalAccuracy: 'high' as const
    }
  } as USSDTranslationKey,

  generalConsultation: {
    french: 'Consultation générale',
    hausa: 'Binciken lafiya na gaba ɗaya',
    optimization: {
      targetLength: 30,
      shortVersion: {
        french: 'Consultation',
        hausa: 'Bincike'
      }
    },
    cultural: {
      medicalAccuracy: 'high' as const
    }
  } as USSDTranslationKey,

  maternalHealth: {
    french: 'Santé maternelle',
    hausa: 'Kiwon lafiyar uwa',
    optimization: {
      targetLength: 25
    },
    cultural: {
      medicalAccuracy: 'high' as const,
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  childHealth: {
    french: 'Santé de l\'enfant',
    hausa: 'Kiwon lafiyar yara',
    optimization: {
      targetLength: 25
    },
    cultural: {
      medicalAccuracy: 'high' as const
    }
  } as USSDTranslationKey,

  vaccination: {
    french: 'Vaccination',
    hausa: 'Allurar rigakafi',
    optimization: {
      targetLength: 20
    },
    cultural: {
      medicalAccuracy: 'high' as const
    }
  } as USSDTranslationKey,

  // Appointment confirmation
  appointmentConfirmation: {
    french: 'Confirmation RDV',
    hausa: 'Tabbatar da alƙawari',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  appointmentDetails: {
    french: 'Détails du rendez-vous:',
    hausa: 'Bayanan alƙawari:',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  clinicLabel: {
    french: 'Clinique:',
    hausa: 'Asibiti:',
    optimization: {
      targetLength: 15
    },
    cultural: {
      medicalAccuracy: 'medium' as const
    }
  } as USSDTranslationKey,

  serviceLabel: {
    french: 'Service:',
    hausa: 'Aiki:',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  dateLabel: {
    french: 'Date:',
    hausa: 'Rana:',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  timeLabel: {
    french: 'Heure:',
    hausa: 'Lokaci:',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  // Payment options
  paymentOptions: {
    french: 'Options de paiement',
    hausa: 'Zaɓuɓukan biyan kuɗi',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  airtelMoney: {
    french: 'Airtel Money',
    hausa: 'Airtel Money',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  moovMoney: {
    french: 'Moov Money',
    hausa: 'Moov Money',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  payLater: {
    french: 'Payer plus tard',
    hausa: 'Biya daga baya',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  // Confirmation messages
  confirm: {
    french: 'Confirmer',
    hausa: 'Tabbatar',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  cancel: {
    french: 'Annuler',
    hausa: 'Soke',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  goBack: {
    french: 'Retour',
    hausa: 'Koma baya',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  // Success and completion messages
  appointmentBooked: {
    french: 'Rendez-vous confirmé!',
    hausa: 'An tabbatar da alƙawari!',
    optimization: {
      targetLength: 25
    },
    cultural: {
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  smsConfirmation: {
    french: 'SMS de confirmation envoyé',
    hausa: 'An aika SMS na tabbatarwa',
    optimization: {
      targetLength: 30
    }
  } as USSDTranslationKey,

  thankYou: {
    french: 'Merci d\'utiliser SahaCare!',
    hausa: 'Na gode da amfani da SahaCare!',
    optimization: {
      targetLength: 30
    },
    cultural: {
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  // Error messages
  invalidSelection: {
    french: 'Sélection invalide. Réessayez.',
    hausa: 'Zaɓin ba daidai ba. Ka sake gwadawa.',
    optimization: {
      targetLength: 35
    }
  } as USSDTranslationKey,
  systemError: {
    french: 'Erreur système. Réessayez.',
    hausa: 'Matsala ta faru. Ka sake gwadawa.',
    optimization: {
      targetLength: 35
    }
  } as USSDTranslationKey,

  rateLimitExceeded: {
    french: 'Trop de demandes. Veuillez réessayer bientôt.',
    hausa: 'Yawan buƙatu. Don Allah sake gwadawa nan gaba kaɗan.',
    optimization: {
      targetLength: 60,
      shortVersion: {
        french: 'Trop de demandes. Réessayez.',
        hausa: 'Yawan buƙatu. Ka sake gwadawa.'
      }
    }
  } as USSDTranslationKey,
  sessionTimeout: {
    french: 'Session expirée. Redémarrez.',
    hausa: 'Lokaci ya ƙare. Ka sake farawa.',
    optimization: {
      targetLength: 35
    }
  } as USSDTranslationKey,

  networkError: {
    french: 'Erreur réseau. Veuillez réessayer.',
    hausa: 'Matsalar hanyar sadarwa. Ka sake gwadawa.',
    optimization: {
      targetLength: 40
    }
  } as USSDTranslationKey,

  // Help and support
  helpMessage: {
    french: 'Aide: Appelez 3030 pour assistance',
    hausa: 'Taimako: Kira 3030 don taimako',
    optimization: {
      targetLength: 35
    }
  } as USSDTranslationKey,

  supportHours: {
    french: 'Support: 8h-20h, 7j/7',
    hausa: 'Taimako: 8h-20h, kwana 7',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  // Navigation helpers
  selectOption: {
    french: 'Sélectionnez une option:',
    hausa: 'Zaɓi zaɓi ɗaya:',
    optimization: {
      targetLength: 25
    }
  } as USSDTranslationKey,

  enterNumber: {
    french: 'Entrez le numéro:',
    hausa: 'Shigar da lamba:',
    optimization: {
      targetLength: 20
    }
  } as USSDTranslationKey,

  // Time-related translations
  morning: {
    french: 'Matin',
    hausa: 'Safiya',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  afternoon: {
    french: 'Après-midi',
    hausa: 'Rana',
    optimization: {
      targetLength: 15
    }
  } as USSDTranslationKey,

  evening: {
    french: 'Soir',
    hausa: 'Yamma',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  // Days of the week
  monday: {
    french: 'Lundi',
    hausa: 'Litinin',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  tuesday: {
    french: 'Mardi',
    hausa: 'Talata',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  wednesday: {
    french: 'Mercredi',
    hausa: 'Laraba',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  thursday: {
    french: 'Jeudi',
    hausa: 'Alhamis',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  friday: {
    french: 'Vendredi',
    hausa: 'Jumma\'a',
    optimization: {
      targetLength: 10
    },
    cultural: {
      timeContext: 'Islamic prayer day - respect prayer times',
      respectLevel: 'formal' as const
    }
  } as USSDTranslationKey,

  saturday: {
    french: 'Samedi',
    hausa: 'Asabar',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey,

  sunday: {
    french: 'Dimanche',
    hausa: 'Lahadi',
    optimization: {
      targetLength: 10
    }
  } as USSDTranslationKey
};

/**
 * Language enumeration for type safety.
 */
export type SupportedLanguage = 'hausa' | 'french';

/**
 * Translation function with optimization for 2G networks.
 * 
 * @param key - Translation key from USSD_TRANSLATIONS
 * @param language - Target language
 * @param useShortVersion - Whether to use optimized short version if available
 * @returns Translated text optimized for USSD display
 */
export function translate(
  key: keyof typeof USSD_TRANSLATIONS, 
  language: SupportedLanguage, 
  useShortVersion: boolean = false
): string {
  const translation = USSD_TRANSLATIONS[key];
  
  if (!translation) {
    console.warn(`Missing translation for key: ${key}`);
    return `[${key}]`; // Fallback for missing translations
  }
  
  // Use short version if requested and available
  if (useShortVersion && translation.optimization?.shortVersion) {
    return translation.optimization.shortVersion[language];
  }
  
  return translation[language];
}

/**
 * Builds complete USSD menu with translations.
 * 
 * @param menuItems - Array of menu item keys
 * @param language - Target language
 * @param title - Optional menu title key
 * @returns Formatted USSD menu string
 */
export function buildUSSDMenu(
  menuItems: Array<{ key: keyof typeof USSD_TRANSLATIONS; option: number }>,
  language: SupportedLanguage,
  title?: keyof typeof USSD_TRANSLATIONS
): string {
  let menu = '';
  
  // Add title if provided
  if (title) {
    menu += translate(title, language) + '\n';
  }
  
  // Add menu items
  menuItems.forEach(item => {
    menu += `${item.option}. ${translate(item.key, language)}\n`;
  });
  
  // Remove trailing newline
  return menu.trim();
}

/**
 * Gets character count for translation optimization.
 * 
 * @param key - Translation key
 * @param language - Target language
 * @param useShortVersion - Whether to check short version
 * @returns Character count for network optimization
 */
export function getTranslationLength(
  key: keyof typeof USSD_TRANSLATIONS,
  language: SupportedLanguage,
  useShortVersion: boolean = false
): number {
  return translate(key, language, useShortVersion).length;
}