/**
 * SMS template translations for Niger healthcare communications.
 * 
 * Medical SMS templates supporting Hausa and French with Islamic cultural
 * sensitivity, prayer time awareness, and healthcare compliance for
 * appointment confirmations, payment notifications, and health education.
 * 
 * @fileoverview SMS bilingual templates with medical terminology and cultural optimization
 * @version 1.0.0
 * @since 2025-08-27
 * @compliance Niger healthcare communication standards, SMS character optimization
 * @cultural Islamic calendar integration, prayer time awareness, Ramadan considerations
 * @security Patient data anonymization, consent compliance
 */

/**
 * SMS template structure with cultural and technical optimization.
 */
export interface SMSTemplate {
  /** French SMS template */
  french: string;
  
  /** Hausa SMS template */
  hausa: string;
  
  /** Template variables used for personalization */
  variables: string[];
  
  /** Character optimization details */
  optimization: {
    /** Character count for French version */
    frenchLength: number;
    /** Character count for Hausa version */
    hausaLength: number;
    /** Number of SMS parts required */
    smsPartsEstimate: number;
    /** Whether template uses Unicode characters */
    usesUnicode: boolean;
  };
  
  /** Cultural sensitivity metadata */
  cultural: {
    /** Whether template respects prayer times */
    respectsPrayerTimes: boolean;
    /** Appropriate timing for delivery */
    preferredDeliveryWindow: string;
    /** Ramadan-specific considerations */
    ramadanAdaptation?: string;
    /** Formality level for medical context */
    formalityLevel: 'high' | 'medium' | 'low';
  };
  
  /** Healthcare compliance details */
  compliance: {
    /** Patient consent requirements */
    requiresConsent: boolean;
    /** Data retention category */
    retentionCategory: 'appointment' | 'payment' | 'health_education' | 'emergency';
    /** Audit logging requirements */
    auditLevel: 'high' | 'medium' | 'low';
  };
}

/**
 * Healthcare SMS templates organized by communication type.
 */
export const SMS_TEMPLATES = {
  // Appointment confirmation templates
  appointmentConfirmation: {
    french: 'SahaCare: Votre rendez-vous est confirmé le {{date}} à {{time}} à {{clinic}} pour {{service}}. Ref: {{reference}}. Info: 3030',
    hausa: 'SahaCare: An tabbatar da alƙawarin ku ranar {{date}} da karfe {{time}} a {{clinic}} don {{service}}. Ref: {{reference}}. Bayani: 3030',
    variables: ['date', 'time', 'clinic', 'service', 'reference'],
    optimization: {
      frenchLength: 120,
      hausaLength: 125,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-20:00',
      formalityLevel: 'high' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'appointment' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Appointment reminder templates
  appointmentReminder: {
    french: 'SahaCare: Rappel - RDV demain {{date}} à {{time}} à {{clinic}}. Confirmez en répondant OUI ou annulez: NON. Ref: {{reference}}',
    hausa: 'SahaCare: Tunawa - Alƙawari gobe {{date}} da karfe {{time}} a {{clinic}}. Tabbatar da I ko soke da A\'A. Ref: {{reference}}',
    variables: ['date', 'time', 'clinic', 'reference'],
    optimization: {
      frenchLength: 115,
      hausaLength: 120,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-18:00',
      ramadanAdaptation: 'Avoid sending during iftar time',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'appointment' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Appointment cancellation
  appointmentCancellation: {
    french: 'SahaCare: Votre RDV du {{date}} à {{time}} est annulé. Reprogrammez sur *99# ou appelez {{phone}}. Désolé pour le dérangement.',
    hausa: 'SahaCare: An soke alƙawarin ku na {{date}} da karfe {{time}}. Sake tsarawa akan *99# ko kira {{phone}}. Mu hakuri da damua.',
    variables: ['date', 'time', 'phone'],
    optimization: {
      frenchLength: 125,
      hausaLength: 120,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-20:00',
      formalityLevel: 'high' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'appointment' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Payment confirmation
  paymentConfirmation: {
    french: 'SahaCare: Paiement de {{amount}} XOF reçu via {{provider}} pour RDV {{date}}. Transaction: {{transactionId}}. Merci!',
    hausa: 'SahaCare: An karbi biyan {{amount}} XOF ta {{provider}} don alƙawari {{date}}. Ma\'amala: {{transactionId}}. Na gode!',
    variables: ['amount', 'provider', 'date', 'transactionId'],
    optimization: {
      frenchLength: 110,
      hausaLength: 115,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-20:00',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'payment' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Payment failure notification
  paymentFailure: {
    french: 'SahaCare: Paiement échoué pour RDV {{date}}. Réessayez sur *99# ou payez à la clinique. Support: 3030',
    hausa: 'SahaCare: Biyan kuɗi ya kasa don alƙawari {{date}}. Sake gwadawa akan *99# ko biya a asibiti. Taimako: 3030',
    variables: ['date'],
    optimization: {
      frenchLength: 105,
      hausaLength: 110,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-19:00',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'payment' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Health education messages
  healthEducationGeneral: {
    french: 'SahaCare Santé: {{healthTip}}. Consultez régulièrement votre médecin. RDV sur *99#. Info: sahacare.ne',
    hausa: 'SahaCare Lafiya: {{healthTip}}. Ku tuna da duban likita akai-akai. Alƙawari akan *99#. Bayani: sahacare.ne',
    variables: ['healthTip'],
    optimization: {
      frenchLength: 100,
      hausaLength: 105,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '09:00-17:00',
      ramadanAdaptation: 'Focus on fasting health during Ramadan',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: false,
      retentionCategory: 'health_education' as const,
      auditLevel: 'low' as const
    }
  } as SMSTemplate,

  // Maternal health reminders
  maternalHealthReminder: {
    french: 'SahaCare Maternité: Temps pour votre consultation prénatale. RDV gratuit sur *99#. Votre santé et celle de bébé sont importantes.',
    hausa: 'SahaCare Haihuwa: Lokaci don duban ciki. Alƙawari kyauta akan *99#. Lafiyar ku da na jariri tana da muhimmanci.',
    variables: [],
    optimization: {
      frenchLength: 135,
      hausaLength: 130,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '09:00-18:00',
      formalityLevel: 'high' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'health_education' as const,
      auditLevel: 'medium' as const
    }
  } as SMSTemplate,

  // Vaccination reminders
  vaccinationReminder: {
    french: 'SahaCare Vaccination: {{childName}} doit recevoir le vaccin {{vaccineName}} avant {{dueDate}}. RDV gratuit sur *99#.',
    hausa: 'SahaCare Rigakafi: {{childName}} yana buƙatar allurar {{vaccineName}} kafin {{dueDate}}. Alƙawari kyauta akan *99#.',
    variables: ['childName', 'vaccineName', 'dueDate'],
    optimization: {
      frenchLength: 115,
      hausaLength: 120,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-17:00',
      formalityLevel: 'high' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'health_education' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // Emergency alerts
  emergencyAlert: {
    french: 'URGENCE SahaCare: {{alertMessage}}. Contactez immédiatement le {{emergencyNumber}} ou rendez-vous au centre le plus proche.',
    hausa: 'GAGGAWA SahaCare: {{alertMessage}}. Ku kira {{emergencyNumber}} nan take ko zuwa cibiyar da ta fi kusa.',
    variables: ['alertMessage', 'emergencyNumber'],
    optimization: {
      frenchLength: 130,
      hausaLength: 125,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: false, // Emergency messages ignore timing
      preferredDeliveryWindow: '24/7',
      formalityLevel: 'high' as const
    },
    compliance: {
      requiresConsent: false, // Emergency overrides consent
      retentionCategory: 'emergency' as const,
      auditLevel: 'high' as const
    }
  } as SMSTemplate,

  // System maintenance notifications
  systemMaintenance: {
    french: 'SahaCare: Maintenance système {{date}} de {{startTime}} à {{endTime}}. Service temporairement indisponible. Merci de votre patience.',
    hausa: 'SahaCare: Gyaran tsarin {{date}} daga {{startTime}} zuwa {{endTime}}. Sabis ɗin ba zai kasance ba na ɗan lokaci. Mu hakuri.',
    variables: ['date', 'startTime', 'endTime'],
    optimization: {
      frenchLength: 125,
      hausaLength: 120,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '09:00-18:00',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: false,
      retentionCategory: 'appointment' as const,
      auditLevel: 'low' as const
    }
  } as SMSTemplate,

  // Welcome message for new patients
  welcomeNewPatient: {
    french: 'Bienvenue sur SahaCare {{patientName}}! Votre compte est créé. Prenez RDV sur *99#. Support: 3030. Bonne santé!',
    hausa: 'Barka da zuwa SahaCare {{patientName}}! An ƙirƙiri asusu. Yi alƙawari akan *99#. Taimako: 3030. Lafiya lau!',
    variables: ['patientName'],
    optimization: {
      frenchLength: 110,
      hausaLength: 105,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '08:00-19:00',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: true,
      retentionCategory: 'appointment' as const,
      auditLevel: 'medium' as const
    }
  } as SMSTemplate,

  // Health tips by category
  healthTipHygiene: {
    french: 'Conseil SahaCare: Lavez-vous les mains régulièrement à l\'eau et au savon pendant 20 secondes. Protection efficace contre les infections.',
    hausa: 'Shawarar SahaCare: Ku wanke hannuwa akai-akai da ruwa da sabulu na daƙiƙa 20. Kariya mai ƙarfi daga cututtuka.',
    variables: [],
    optimization: {
      frenchLength: 135,
      hausaLength: 130,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '10:00-16:00',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: false,
      retentionCategory: 'health_education' as const,
      auditLevel: 'low' as const
    }
  } as SMSTemplate,

  healthTipNutrition: {
    french: 'Conseil SahaCare: Mangez des fruits et légumes variés chaque jour. Buvez beaucoup d\'eau. Alimentation équilibrée = bonne santé!',
    hausa: 'Shawarar SahaCare: Ku ci \'ya\'yan itace da kayan lambu iri-iri kowace rana. Sha ruwa da yawa. Abinci mai daidaita = lafiya!',
    variables: [],
    optimization: {
      frenchLength: 130,
      hausaLength: 135,
      smsPartsEstimate: 1,
      usesUnicode: true
    },
    cultural: {
      respectsPrayerTimes: true,
      preferredDeliveryWindow: '09:00-17:00',
      ramadanAdaptation: 'Adjust timing for iftar and suhur during Ramadan',
      formalityLevel: 'medium' as const
    },
    compliance: {
      requiresConsent: false,
      retentionCategory: 'health_education' as const,
      auditLevel: 'low' as const
    }
  } as SMSTemplate
};

/**
 * Language type for SMS templates.
 */
export type SMSLanguage = 'hausa' | 'french';

/**
 * Template types for categorization.
 */
export type SMSTemplateType = keyof typeof SMS_TEMPLATES;

/**
 * Renders SMS template with variable substitution.
 * 
 * @param templateKey - SMS template identifier
 * @param language - Target language for rendering
 * @param variables - Variables to substitute in template
 * @returns Rendered SMS message with substituted variables
 * 
 * @example
 * ```typescript
 * const message = renderSMSTemplate('appointmentConfirmation', 'french', {
 *   date: '25/08/2025',
 *   time: '09:00',
 *   clinic: 'Centre de Santé Niamey',
 *   service: 'Consultation générale',
 *   reference: 'APT-001'
 * });
 * ```
 */
export function renderSMSTemplate(
  templateKey: SMSTemplateType,
  language: SMSLanguage,
  variables: Record<string, string> = {}
): string {
  const template = SMS_TEMPLATES[templateKey];
  
  if (!template) {
    throw new Error(`SMS template not found: ${templateKey}`);
  }
  
  let message = template[language];
  
  // Substitute variables in template
  template.variables.forEach(variable => {
    const value = variables[variable];
    if (value) {
      const pattern = new RegExp(`\\{\\{${variable}\\}\\}`, 'g');
      message = message.replace(pattern, value);
    } else {
      console.warn(`Missing variable '${variable}' for SMS template '${templateKey}'`);
    }
  });
  
  return message;
}

/**
 * Gets SMS template metadata for optimization and compliance.
 * 
 * @param templateKey - SMS template identifier
 * @returns Template metadata including optimization and cultural details
 */
export function getSMSTemplateMetadata(templateKey: SMSTemplateType) {
  const template = SMS_TEMPLATES[templateKey];
  
  if (!template) {
    throw new Error(`SMS template not found: ${templateKey}`);
  }
  
  return {
    variables: template.variables,
    optimization: template.optimization,
    cultural: template.cultural,
    compliance: template.compliance
  };
}

/**
 * Validates SMS template variables.
 * 
 * @param templateKey - SMS template identifier
 * @param variables - Variables to validate
 * @returns Validation result with missing variables
 */
export function validateSMSVariables(
  templateKey: SMSTemplateType,
  variables: Record<string, string>
): {
  isValid: boolean;
  missingVariables: string[];
  extraVariables: string[];
} {
  const template = SMS_TEMPLATES[templateKey];
  
  if (!template) {
    throw new Error(`SMS template not found: ${templateKey}`);
  }
  
  const requiredVariables = template.variables;
  const providedVariables = Object.keys(variables);
  
  const missingVariables = requiredVariables.filter(
    variable => !providedVariables.includes(variable)
  );
  
  const extraVariables = providedVariables.filter(
    variable => !requiredVariables.includes(variable)
  );
  
  return {
    isValid: missingVariables.length === 0,
    missingVariables,
    extraVariables
  };
}

/**
 * Estimates SMS cost based on character count and parts.
 * 
 * @param templateKey - SMS template identifier
 * @param language - Target language
 * @param variables - Variables for character count calculation
 * @returns Cost estimation in XOF (West African CFA franc)
 */
export function estimateSMSCost(
  templateKey: SMSTemplateType,
  language: SMSLanguage,
  variables: Record<string, string> = {}
): {
  characterCount: number;
  smsPartsCount: number;
  estimatedCostXOF: number;
} {
  const renderedMessage = renderSMSTemplate(templateKey, language, variables);
  const template = SMS_TEMPLATES[templateKey];
  
  const characterCount = renderedMessage.length;
  const isUnicode = template.optimization.usesUnicode;
  const maxCharsPerSMS = isUnicode ? 70 : 160;
  
  const smsPartsCount = Math.ceil(characterCount / maxCharsPerSMS);
  const costPerSMS = 25; // XOF per SMS part in Niger
  const estimatedCostXOF = smsPartsCount * costPerSMS;
  
  return {
    characterCount,
    smsPartsCount,
    estimatedCostXOF
  };
}

/**
 * Checks if SMS template should respect prayer times.
 * 
 * @param templateKey - SMS template identifier
 * @returns Whether template should respect Islamic prayer timing
 */
export function shouldRespectPrayerTimes(templateKey: SMSTemplateType): boolean {
  const template = SMS_TEMPLATES[templateKey];
  return template?.cultural.respectsPrayerTimes || false;
}

/**
 * Gets preferred delivery window for SMS template.
 * 
 * @param templateKey - SMS template identifier
 * @returns Preferred delivery time window
 */
export function getPreferredDeliveryWindow(templateKey: SMSTemplateType): string {
  const template = SMS_TEMPLATES[templateKey];
  return template?.cultural.preferredDeliveryWindow || '08:00-20:00';
}