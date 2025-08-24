import { useMemo } from 'react';

interface Translations {
  [key: string]: {
    hausa: string;
    french: string;
  };
}

const translations: Translations = {
  // Form titles
  patientInfo: {
    hausa: 'Bayanai na Majiyyaci',
    french: 'Informations Patient'
  },
  appointmentBooking: {
    hausa: 'Ajiye Aloka',
    french: 'Réservation de Rendez-vous'
  },
  paymentInfo: {
    hausa: 'Bayanai na Biyan Kuɗi',
    french: 'Informations de Paiement'
  },
  form: {
    hausa: 'Fom',
    french: 'Formulaire'
  },

  // Field labels
  patientName: {
    hausa: 'Sunan Majiyyaci',
    french: 'Nom du Patient'
  },
  phoneNumber: {
    hausa: 'Lambar Waya',
    french: 'Numéro de Téléphone'
  },
  gender: {
    hausa: 'Jinsi',
    french: 'Sexe'
  },
  dateOfBirth: {
    hausa: 'Ranar Haihuwa',
    french: 'Date de Naissance'
  },
  familyRelation: {
    hausa: 'Dangantaka da Iyali',
    french: 'Relation Familiale'
  },
  preferredLanguage: {
    hausa: 'Harshen da ya fi So',
    french: 'Langue Préférée'
  },
  emergencyContact: {
    hausa: 'Lambar Gaggawa',
    french: 'Contact d\'Urgence'
  },
  medicalService: {
    hausa: 'Nau\'in Magani',
    french: 'Service Médical'
  },

  // Error messages
  required: {
    hausa: 'Wannan bayanin wajibi ne',
    french: 'Ce champ est requis'
  },
  invalidPhone: {
    hausa: 'Lambar waya ba daidai ba ce',
    french: 'Numéro de téléphone invalide'
  },
  invalidName: {
    hausa: 'Sunan ba daidai ba ne',
    french: 'Nom invalide'
  },
  tooShort: {
    hausa: 'Ya yi gajarta',
    french: 'Trop court'
  },
  tooLong: {
    hausa: 'Ya yi tsawo',
    french: 'Trop long'
  },
  invalidCharacters: {
    hausa: 'Akwai haruffa da ba daidai ba',
    french: 'Caractères invalides'
  },

  // Success messages
  saved: {
    hausa: 'An ajiye bayanai',
    french: 'Informations sauvegardées'
  },
  submitted: {
    hausa: 'An aika bayanai',
    french: 'Formulaire soumis'
  },

  // Action buttons
  save: {
    hausa: 'Ajiye',
    french: 'Sauvegarder'
  },
  submit: {
    hausa: 'Aika',
    french: 'Soumettre'
  },
  cancel: {
    hausa: 'Soke',
    french: 'Annuler'
  },
  reset: {
    hausa: 'Sake farawa',
    french: 'Réinitialiser'
  },

  // Cultural terms
  culturalConsiderations: {
    hausa: 'Zaɓukan Al\'ada',
    french: 'Considérations Culturelles'
  },
  photoConsent: {
    hausa: 'Izinin Hoto',
    french: 'Consentement Photo'
  },
  maleStaffOnly: {
    hausa: 'Ma\'aikatan Maza Kawai',
    french: 'Personnel Masculin Uniquement'
  },
  familyDecisionMaker: {
    hausa: 'Mai Yanke Shawara ga Iyali',
    french: 'Décideur Familial'
  },

  // Loading states
  loading: {
    hausa: 'Ana aiki...',
    french: 'Chargement...'
  },
  saving: {
    hausa: 'Ana ajiyewa...',
    french: 'Sauvegarde...'
  },
  submitting: {
    hausa: 'Ana aikawa...',
    french: 'Envoi...'
  }
};

export const useFormTranslation = (currentLanguage: 'hausa' | 'french') => {
  const t = useMemo(() => {
    return Object.keys(translations).reduce((acc, key) => {
      acc[key] = translations[key][currentLanguage];
      return acc;
    }, {} as { [key: string]: string });
  }, [currentLanguage]);

  const getFieldLabel = (fieldName: string): string => {
    return translations[fieldName]?.[currentLanguage] || fieldName;
  };

  const getErrorMessage = (errorType: string): string => {
    return translations[errorType]?.[currentLanguage] || errorType;
  };

  const getFormattedMessage = (messageKey: string, params?: { [key: string]: string }): string => {
    let message = translations[messageKey]?.[currentLanguage] || messageKey;
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        message = message.replace(`{${key}}`, value);
      });
    }
    
    return message;
  };

  return {
    t,
    getFieldLabel,
    getErrorMessage,
    getFormattedMessage,
    currentLanguage
  };
};