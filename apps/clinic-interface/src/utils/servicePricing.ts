// Service pricing for Niger healthcare system (in FCFA)
export const servicePricing = {
  // English keys
  'consultation': 2500,        // General consultation
  'vaccination': 1500,         // Vaccination
  'emergency': 5000,          // Emergency care
  'prenatal': 3000,           // Prenatal care
  'pediatric': 2000,          // Pediatric consultation
  
  // French service names
  'Consultation générale': 2500,
  'Consultation pédiatrique': 2000,
  'Suivi de grossesse': 3000,
  'Consultation de contrôle': 2500,
  'Consultation cardiaque': 3500,
  'Bilan de santé': 4000,
  'Urgence mineure': 5000,
  'Vaccination': 1500,
  'Urgence': 5000,
  'Suivi prénatal': 3000,
  'Pédiatrie': 2000,
  
  // Hausa service names
  'Dubawa': 2500,             // General consultation
  'Allurar rigakafi': 1500,   // Vaccination
  'Gaggawa': 5000,            // Emergency
  'Kula da mata masu ciki': 3000, // Prenatal
  'Kula da yara': 2000        // Pediatric
};

// Service name mapping from form keys to display names
export const serviceNameMapping = {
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

export const getServicePrice = (serviceName: string): number => {
  return servicePricing[serviceName as keyof typeof servicePricing] || 2500; // Default price
};

export const getServiceDisplayName = (serviceKey: string, language: 'hausa' | 'french'): string => {
  return serviceNameMapping[language][serviceKey as keyof typeof serviceNameMapping[typeof language]] || serviceKey;
};

export const formatPrice = (price: number, language: 'hausa' | 'french'): string => {
  return `${price.toLocaleString()} FCFA`;
};