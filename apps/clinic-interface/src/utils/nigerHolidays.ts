// Niger national holidays and cultural events

interface NigerHoliday {
  name: string;
  nameHausa: string;
  nameFrench: string;
  month: number;
  day: number;
  type: 'national' | 'religious' | 'cultural' | 'commemorative';
  clinicImpact: 'closed' | 'limited' | 'normal';
  description: {
    hausa: string;
    french: string;
  };
}

const nigerHolidays: NigerHoliday[] = [
  {
    name: 'New Year\'s Day',
    nameHausa: 'Ranar Sabuwar Shekara',
    nameFrench: 'Jour de l\'An',
    month: 1,
    day: 1,
    type: 'national',
    clinicImpact: 'closed',
    description: {
      hausa: 'Ranar bikin sabuwar shekara ta duniya',
      french: 'Célébration du Nouvel An'
    }
  },
  {
    name: 'Independence Day',
    nameHausa: 'Ranar Yancin kai',
    nameFrench: 'Fête de l\'Indépendance',
    month: 8,
    day: 3,
    type: 'national',
    clinicImpact: 'closed',
    description: {
      hausa: 'Ranar da Niger ta sami yancin kai daga Faransa a 1960',
      french: 'Commémoration de l\'indépendance du Niger de la France en 1960'
    }
  },
  {
    name: 'Republic Day',
    nameHausa: 'Ranar Jamhuriya',
    nameFrench: 'Fête de la République',
    month: 12,
    day: 18,
    type: 'national',
    clinicImpact: 'closed',
    description: {
      hausa: 'Ranar kafa jamhuriyar Niger a 1958',
      french: 'Proclamation de la République du Niger en 1958'
    }
  },
  {
    name: 'Labour Day',
    nameHausa: 'Ranar Ma\'aikata',
    nameFrench: 'Fête du Travail',
    month: 5,
    day: 1,
    type: 'national',
    clinicImpact: 'limited',
    description: {
      hausa: 'Ranar girmama ma\'aikata',
      french: 'Journée internationale des travailleurs'
    }
  },
  {
    name: 'Concord Day',
    nameHausa: 'Ranar Jituwa',
    nameFrench: 'Fête de la Concorde',
    month: 4,
    day: 24,
    type: 'national',
    clinicImpact: 'limited',
    description: {
      hausa: 'Ranar girmama zaman lafiya da jituwa',
      french: 'Journée de la paix et de la réconciliation nationale'
    }
  },
  {
    name: 'Traditional Chiefs Day',
    nameHausa: 'Ranar Sarakuna na Gargajiya',
    nameFrench: 'Journée des Chefs Traditionnels',
    month: 2,
    day: 13,
    type: 'cultural',
    clinicImpact: 'normal',
    description: {
      hausa: 'Ranar girmama sarakuna da al\'adun gargajiya',
      french: 'Reconnaissance des chefs traditionnels et des coutumes'
    }
  },
  // Agricultural seasons and market days (not fixed dates but important cultural periods)
  {
    name: 'Harvest Season Start',
    nameHausa: 'Farkon Lokacin Girbi',
    nameFrench: 'Début de la Saison des Récoltes',
    month: 9,
    day: 15, // Approximate
    type: 'cultural',
    clinicImpact: 'normal',
    description: {
      hausa: 'Farkon lokacin girbin hatsi da amfanin gona',
      french: 'Début de la période de récolte des céréales et cultures'
    }
  },
  {
    name: 'Planting Season Start',
    nameHausa: 'Farkon Lokacin Shuka',
    nameFrench: 'Début de la Saison des Semailles',
    month: 5,
    day: 15, // Approximate
    type: 'cultural',
    clinicImpact: 'normal',
    description: {
      hausa: 'Farkon lokacin shuka hatsi da amfanin gona',
      french: 'Début de la période de plantation des cultures'
    }
  }
];

// Check if a date is a Niger national holiday
export const isNigerHoliday = (date: Date): boolean => {
  const month = date.getMonth() + 1; // JavaScript months are 0-indexed
  const day = date.getDate();
  
  return nigerHolidays.some(holiday => 
    holiday.month === month && holiday.day === day
  );
};

// Get holiday information for a specific date
export const getNigerHoliday = (date: Date): NigerHoliday | null => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  return nigerHolidays.find(holiday => 
    holiday.month === month && holiday.day === day
  ) || null;
};

// Get all holidays for a specific month
export const getHolidaysForMonth = (year: number, month: number): NigerHoliday[] => {
  return nigerHolidays.filter(holiday => holiday.month === month);
};

// Get all Niger holidays
export const getNigerHolidays = (): NigerHoliday[] => {
  return [...nigerHolidays];
};

// Check clinic availability on a specific date
export const getClinicAvailability = (date: Date): {
  available: boolean;
  impact: 'closed' | 'limited' | 'normal';
  reason?: string;
  reasonHausa?: string;
  reasonFrench?: string;
} => {
  const holiday = getNigerHoliday(date);
  
  if (!holiday) {
    return { available: true, impact: 'normal' };
  }
  
  return {
    available: holiday.clinicImpact !== 'closed',
    impact: holiday.clinicImpact,
    reason: holiday.name,
    reasonHausa: holiday.nameHausa,
    reasonFrench: holiday.nameFrench
  };
};

// Get seasonal considerations for healthcare in Niger
export const getSeasonalConsiderations = (date: Date): string[] => {
  const month = date.getMonth() + 1;
  const considerations = [];
  
  // Harmattan season (December to February)
  if (month >= 12 || month <= 2) {
    considerations.push(
      'Harmattan season: Increased respiratory issues, dust storms may affect transport'
    );
  }
  
  // Hot season (March to May)
  if (month >= 3 && month <= 5) {
    considerations.push(
      'Hot season: Heat-related illnesses, dehydration risks, limited afternoon hours'
    );
  }
  
  // Rainy season (June to September)
  if (month >= 6 && month <= 9) {
    considerations.push(
      'Rainy season: Transport difficulties, increased malaria risk, flooding concerns'
    );
  }
  
  // Agricultural busy periods
  if (month === 5 || month === 6) {
    considerations.push(
      'Planting season: Rural patients may have limited availability during farming hours'
    );
  }
  
  if (month === 9 || month === 10) {
    considerations.push(
      'Harvest season: Rural patients may prioritize farming activities'
    );
  }
  
  return considerations;
};

// Get traditional market days (varies by region, but typically every 4 or 7 days)
export const isMarketDay = (date: Date, region: 'niamey' | 'maradi' | 'zinder' = 'niamey'): boolean => {
  // Market day cycles vary by region
  const marketCycles = {
    niamey: 7, // Weekly markets (Sundays)
    maradi: 4, // 4-day market cycle
    zinder: 7  // Weekly markets (Fridays)
  };
  
  const baseMarketDays = {
    niamey: 0, // Sunday
    maradi: 1, // Rotates every 4 days starting Monday
    zinder: 5  // Friday
  };
  
  const cycle = marketCycles[region];
  const baseDay = baseMarketDays[region];
  const dayOfWeek = date.getDay();
  
  if (cycle === 7) {
    return dayOfWeek === baseDay;
  } else {
    // For 4-day cycles, calculate based on date
    const daysSinceEpoch = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
    return (daysSinceEpoch % cycle) === (baseDay % cycle);
  }
};

// Get cultural event information for patient scheduling
export const getCulturalEventInfo = (date: Date, language: 'hausa' | 'french' = 'french'): {
  hasEvent: boolean;
  eventName?: string;
  impact?: string;
  recommendation?: string;
} => {
  const holiday = getNigerHoliday(date);
  
  if (!holiday) {
    return { hasEvent: false };
  }
  
  const eventName = language === 'hausa' ? holiday.nameHausa : holiday.nameFrench;
  const description = holiday.description[language];
  
  let impact = '';
  let recommendation = '';
  
  switch (holiday.clinicImpact) {
    case 'closed':
      impact = language === 'hausa' 
        ? 'Asibitin za ta rufe'
        : 'Clinique fermée';
      recommendation = language === 'hausa'
        ? 'Zaɓi wata rana don aloka'
        : 'Choisissez une autre date pour votre rendez-vous';
      break;
    case 'limited':
      impact = language === 'hausa'
        ? 'Ayyukan asibitin za su yi ƙanƙanta'
        : 'Services limités';
      recommendation = language === 'hausa'
        ? 'Gaggawa kawai za a yi'
        : 'Urgences seulement';
      break;
    case 'normal':
      impact = language === 'hausa'
        ? 'Ayyukan asibitin za su ci gaba da aiki'
        : 'Services normaux';
      recommendation = language === 'hausa'
        ? 'Ana iya ajiye aloka'
        : 'Rendez-vous possibles';
      break;
  }
  
  return {
    hasEvent: true,
    eventName,
    impact,
    recommendation
  };
};