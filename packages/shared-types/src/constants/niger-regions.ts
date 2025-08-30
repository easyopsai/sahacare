/**
 * Niger administrative regions constants for SahaCare Healthcare Platform.
 * 
 * Defines Niger's 8 administrative regions with multilingual names,
 * geographic coordinates, healthcare facility distribution, and
 * cultural context for regional healthcare service delivery.
 * 
 * @fileoverview Niger regions constants with healthcare context
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger administrative and healthcare regional organization
 */

import { NigerRegion } from '../types/clinic.types';

/**
 * Niger region configuration interface.
 * 
 * Comprehensive information about Niger administrative regions
 * including multilingual names, geographic data, and healthcare context.
 */
export interface NigerRegionConfig {
  /** Region identifier */
  region: NigerRegion;
  
  /** Official region name in French */
  nameFrench: string;
  
  /** Region name in Hausa */
  nameHausa: string;
  
  /** Region capital city */
  capital: string;
  
  /** Capital city name in Hausa */
  capitalHausa: string;
  
  /** Region code (ISO 3166-2:NE) */
  regionCode: string;
  
  /** Geographic coordinates of regional center */
  coordinates: {
    latitude: number;
    longitude: number;
  };
  
  /** Region area in square kilometers */
  areaKm2: number;
  
  /** Estimated population */
  population: number;
  
  /** Primary languages spoken */
  primaryLanguages: string[];
  
  /** Major ethnic groups */
  ethnicGroups: string[];
  
  /** Healthcare context */
  healthcareContext: RegionHealthcareContext;
  
  /** Economic activities */
  economicActivities: string[];
  
  /** Climate zone */
  climateZone: 'saharan' | 'sahelian' | 'sudanian';
  
  /** Time zone (all Niger is GMT+1) */
  timezone: 'GMT+1';
  
  /** Mobile network coverage quality */
  networkCoverage: 'excellent' | 'good' | 'fair' | 'limited';
  
  /** Distance from Niamey in kilometers */
  distanceFromNiameyKm: number;
}

/**
 * Regional healthcare context information.
 */
export interface RegionHealthcareContext {
  /** Number of public hospitals */
  publicHospitals: number;
  
  /** Number of health centers */
  healthCenters: number;
  
  /** Number of health posts */
  healthPosts: number;
  
  /** Healthcare staff per 1000 population */
  healthcareStaffPer1000: number;
  
  /** Primary health challenges */
  primaryHealthChallenges: string[];
  
  /** Seasonal health patterns */
  seasonalHealthPatterns: string[];
  
  /** Traditional medicine practices */
  traditionalMedicinePractices: string[];
  
  /** Healthcare accessibility rating */
  accessibilityRating: 'high' | 'medium' | 'low' | 'very_low';
  
  /** Maternal health indicators */
  maternalHealthIndicators: {
    maternalMortalityRate: number; // per 100,000 live births
    skilledBirthAttendance: number; // percentage
  };
  
  /** Child health indicators */
  childHealthIndicators: {
    under5MortalityRate: number; // per 1,000 live births
    vaccinationCoverage: number; // percentage
    malnutritionRate: number; // percentage
  };
}

/**
 * Comprehensive Niger regions configuration.
 */
export const NIGER_REGIONS_CONFIG: Record<NigerRegion, NigerRegionConfig> = {
  [NigerRegion.NIAMEY]: {
    region: NigerRegion.NIAMEY,
    nameFrench: 'Niamey',
    nameHausa: 'Niamey',
    capital: 'Niamey',
    capitalHausa: 'Niamey',
    regionCode: 'NE-8',
    coordinates: {
      latitude: 13.5137,
      longitude: 2.1098
    },
    areaKm2: 670,
    population: 1300000,
    primaryLanguages: ['French', 'Hausa', 'Zarma', 'Fulfulde'],
    ethnicGroups: ['Zarma', 'Hausa', 'Fulani', 'Tuareg', 'Arab'],
    healthcareContext: {
      publicHospitals: 3,
      healthCenters: 25,
      healthPosts: 45,
      healthcareStaffPer1000: 2.8,
      primaryHealthChallenges: ['Urban pollution', 'Traffic accidents', 'Non-communicable diseases', 'Infectious diseases'],
      seasonalHealthPatterns: ['Malaria peak in rainy season', 'Respiratory infections in dry season'],
      traditionalMedicinePractices: ['Herbal medicine', 'Spiritual healing'],
      accessibilityRating: 'high',
      maternalHealthIndicators: {
        maternalMortalityRate: 375,
        skilledBirthAttendance: 85
      },
      childHealthIndicators: {
        under5MortalityRate: 65,
        vaccinationCoverage: 78,
        malnutritionRate: 15
      }
    },
    economicActivities: ['Government services', 'Commerce', 'Industry', 'Services'],
    climateZone: 'sahelian',
    timezone: 'GMT+1',
    networkCoverage: 'excellent',
    distanceFromNiameyKm: 0
  },
  
  [NigerRegion.AGADEZ]: {
    region: NigerRegion.AGADEZ,
    nameFrench: 'Agadez',
    nameHausa: 'Agadez',
    capital: 'Agadez',
    capitalHausa: 'Agadez',
    regionCode: 'NE-1',
    coordinates: {
      latitude: 16.9719,
      longitude: 7.9911
    },
    areaKm2: 667799,
    population: 550000,
    primaryLanguages: ['Tamasheq', 'Hausa', 'French', 'Arabic'],
    ethnicGroups: ['Tuareg', 'Arab', 'Hausa', 'Toubou'],
    healthcareContext: {
      publicHospitals: 1,
      healthCenters: 12,
      healthPosts: 35,
      healthcareStaffPer1000: 0.8,
      primaryHealthChallenges: ['Desert health conditions', 'Limited water access', 'Respiratory diseases', 'Malnutrition'],
      seasonalHealthPatterns: ['Heat-related illnesses in hot season', 'Water scarcity diseases'],
      traditionalMedicinePractices: ['Desert plant medicine', 'Nomadic healing traditions'],
      accessibilityRating: 'low',
      maternalHealthIndicators: {
        maternalMortalityRate: 590,
        skilledBirthAttendance: 45
      },
      childHealthIndicators: {
        under5MortalityRate: 110,
        vaccinationCoverage: 55,
        malnutritionRate: 28
      }
    },
    economicActivities: ['Mining (uranium)', 'Livestock', 'Tourism', 'Trade'],
    climateZone: 'saharan',
    timezone: 'GMT+1',
    networkCoverage: 'fair',
    distanceFromNiameyKm: 945
  },
  
  [NigerRegion.DIFFA]: {
    region: NigerRegion.DIFFA,
    nameFrench: 'Diffa',
    nameHausa: 'Diffa',
    capital: 'Diffa',
    capitalHausa: 'Diffa',
    regionCode: 'NE-2',
    coordinates: {
      latitude: 13.3154,
      longitude: 12.6113
    },
    areaKm2: 140216,
    population: 680000,
    primaryLanguages: ['Kanuri', 'Hausa', 'Arabic', 'French'],
    ethnicGroups: ['Kanuri', 'Hausa', 'Arab', 'Fulani'],
    healthcareContext: {
      publicHospitals: 1,
      healthCenters: 8,
      healthPosts: 25,
      healthcareStaffPer1000: 1.1,
      primaryHealthChallenges: ['Conflict-related injuries', 'Displacement health issues', 'Malnutrition', 'Mental health'],
      seasonalHealthPatterns: ['Cholera outbreaks in rainy season', 'Malaria transmission'],
      traditionalMedicinePractices: ['Islamic healing practices', 'Herbal remedies'],
      accessibilityRating: 'very_low',
      maternalHealthIndicators: {
        maternalMortalityRate: 720,
        skilledBirthAttendance: 35
      },
      childHealthIndicators: {
        under5MortalityRate: 125,
        vaccinationCoverage: 45,
        malnutritionRate: 35
      }
    },
    economicActivities: ['Agriculture', 'Fishing', 'Livestock', 'Humanitarian assistance'],
    climateZone: 'sahelian',
    timezone: 'GMT+1',
    networkCoverage: 'limited',
    distanceFromNiameyKm: 1200
  },
  
  [NigerRegion.DOSSO]: {
    region: NigerRegion.DOSSO,
    nameFrench: 'Dosso',
    nameHausa: 'Dosso',
    capital: 'Dosso',
    capitalHausa: 'Dosso',
    regionCode: 'NE-3',
    coordinates: {
      latitude: 13.0490,
      longitude: 3.1944
    },
    areaKm2: 31002,
    population: 2400000,
    primaryLanguages: ['Zarma', 'Hausa', 'French', 'Fulfulde'],
    ethnicGroups: ['Zarma', 'Hausa', 'Fulani', 'Gourmanche'],
    healthcareContext: {
      publicHospitals: 2,
      healthCenters: 18,
      healthPosts: 55,
      healthcareStaffPer1000: 1.5,
      primaryHealthChallenges: ['Malaria', 'Malnutrition', 'Maternal mortality', 'Diarrheal diseases'],
      seasonalHealthPatterns: ['Malaria peak June-October', 'Meningitis in dry season'],
      traditionalMedicinePractices: ['Zarma traditional healing', 'Plant-based medicine'],
      accessibilityRating: 'medium',
      maternalHealthIndicators: {
        maternalMortalityRate: 485,
        skilledBirthAttendance: 62
      },
      childHealthIndicators: {
        under5MortalityRate: 85,
        vaccinationCoverage: 68,
        malnutritionRate: 22
      }
    },
    economicActivities: ['Agriculture', 'Livestock', 'Commerce', 'Crafts'],
    climateZone: 'sudanian',
    timezone: 'GMT+1',
    networkCoverage: 'good',
    distanceFromNiameyKm: 130
  },
  
  [NigerRegion.MARADI]: {
    region: NigerRegion.MARADI,
    nameFrench: 'Maradi',
    nameHausa: 'Maradi',
    capital: 'Maradi',
    capitalHausa: 'Maradi',
    regionCode: 'NE-4',
    coordinates: {
      latitude: 13.5008,
      longitude: 7.1015
    },
    areaKm2: 41796,
    population: 4250000,
    primaryLanguages: ['Hausa', 'French', 'Fulfulde'],
    ethnicGroups: ['Hausa', 'Fulani', 'Kanuri'],
    healthcareContext: {
      publicHospitals: 2,
      healthCenters: 22,
      healthPosts: 68,
      healthcareStaffPer1000: 1.3,
      primaryHealthChallenges: ['Malnutrition', 'Malaria', 'Maternal mortality', 'Child mortality'],
      seasonalHealthPatterns: ['Hunger gap April-August', 'Malaria transmission May-November'],
      traditionalMedicinePractices: ['Hausa traditional medicine', 'Islamic healing'],
      accessibilityRating: 'medium',
      maternalHealthIndicators: {
        maternalMortalityRate: 520,
        skilledBirthAttendance: 58
      },
      childHealthIndicators: {
        under5MortalityRate: 95,
        vaccinationCoverage: 65,
        malnutritionRate: 25
      }
    },
    economicActivities: ['Agriculture', 'Commerce', 'Livestock', 'Handicrafts'],
    climateZone: 'sudanian',
    timezone: 'GMT+1',
    networkCoverage: 'good',
    distanceFromNiameyKm: 425
  },
  
  [NigerRegion.TAHOUA]: {
    region: NigerRegion.TAHOUA,
    nameFrench: 'Tahoua',
    nameHausa: 'Tahoua',
    capital: 'Tahoua',
    capitalHausa: 'Tahoua',
    regionCode: 'NE-5',
    coordinates: {
      latitude: 14.8888,
      longitude: 5.2692
    },
    areaKm2: 106677,
    population: 4070000,
    primaryLanguages: ['Hausa', 'Tamasheq', 'French', 'Fulfulde'],
    ethnicGroups: ['Hausa', 'Tuareg', 'Fulani', 'Arab'],
    healthcareContext: {
      publicHospitals: 2,
      healthCenters: 20,
      healthPosts: 62,
      healthcareStaffPer1000: 1.2,
      primaryHealthChallenges: ['Malnutrition', 'Maternal mortality', 'Malaria', 'Respiratory infections'],
      seasonalHealthPatterns: ['Nutritional crisis in lean season', 'Meningitis outbreaks'],
      traditionalMedicinePractices: ['Tuareg traditional medicine', 'Hausa healing practices'],
      accessibilityRating: 'medium',
      maternalHealthIndicators: {
        maternalMortalityRate: 510,
        skilledBirthAttendance: 55
      },
      childHealthIndicators: {
        under5MortalityRate: 92,
        vaccinationCoverage: 62,
        malnutritionRate: 24
      }
    },
    economicActivities: ['Agriculture', 'Livestock', 'Mining', 'Trade'],
    climateZone: 'sahelian',
    timezone: 'GMT+1',
    networkCoverage: 'good',
    distanceFromNiameyKm: 380
  },
  
  [NigerRegion.TILLABERI]: {
    region: NigerRegion.TILLABERI,
    nameFrench: 'Tillabéri',
    nameHausa: 'Tillabéri',
    capital: 'Tillabéri',
    capitalHausa: 'Tillabéri',
    regionCode: 'NE-6',
    coordinates: {
      latitude: 14.2088,
      longitude: 1.4541
    },
    areaKm2: 97251,
    population: 3310000,
    primaryLanguages: ['Zarma', 'Hausa', 'French', 'Fulfulde'],
    ethnicGroups: ['Zarma', 'Hausa', 'Fulani', 'Tuareg'],
    healthcareContext: {
      publicHospitals: 2,
      healthCenters: 16,
      healthPosts: 48,
      healthcareStaffPer1000: 1.1,
      primaryHealthChallenges: ['Security-related health issues', 'Malnutrition', 'Malaria', 'Limited access'],
      seasonalHealthPatterns: ['Malaria transmission in rainy season', 'Food insecurity periods'],
      traditionalMedicinePractices: ['Zarma traditional healing', 'River-based medicine'],
      accessibilityRating: 'low',
      maternalHealthIndicators: {
        maternalMortalityRate: 620,
        skilledBirthAttendance: 42
      },
      childHealthIndicators: {
        under5MortalityRate: 105,
        vaccinationCoverage: 52,
        malnutritionRate: 30
      }
    },
    economicActivities: ['Agriculture', 'Livestock', 'Fishing', 'Rice cultivation'],
    climateZone: 'sahelian',
    timezone: 'GMT+1',
    networkCoverage: 'fair',
    distanceFromNiameyKm: 120
  },
  
  [NigerRegion.ZINDER]: {
    region: NigerRegion.ZINDER,
    nameFrench: 'Zinder',
    nameHausa: 'Zinder',
    capital: 'Zinder',
    capitalHausa: 'Zinder',
    regionCode: 'NE-7',
    coordinates: {
      latitude: 13.8075,
      longitude: 8.9881
    },
    areaKm2: 145430,
    population: 4000000,
    primaryLanguages: ['Hausa', 'Kanuri', 'French', 'Fulfulde'],
    ethnicGroups: ['Hausa', 'Kanuri', 'Fulani', 'Arab'],
    healthcareContext: {
      publicHospitals: 2,
      healthCenters: 19,
      healthPosts: 58,
      healthcareStaffPer1000: 1.2,
      primaryHealthChallenges: ['Malnutrition', 'Maternal mortality', 'Malaria', 'Diarrheal diseases'],
      seasonalHealthPatterns: ['Cholera risk in rainy season', 'Malnutrition peak in lean season'],
      traditionalMedicinePractices: ['Hausa traditional medicine', 'Kanuri healing practices'],
      accessibilityRating: 'medium',
      maternalHealthIndicators: {
        maternalMortalityRate: 500,
        skilledBirthAttendance: 56
      },
      childHealthIndicators: {
        under5MortalityRate: 90,
        vaccinationCoverage: 64,
        malnutritionRate: 23
      }
    },
    economicActivities: ['Agriculture', 'Livestock', 'Commerce', 'Crafts'],
    climateZone: 'sudanian',
    timezone: 'GMT+1',
    networkCoverage: 'good',
    distanceFromNiameyKm: 900
  }
};

/**
 * Get region configuration by region identifier.
 * 
 * @param region - The Niger region
 * @returns Region configuration object
 */
export function getNigerRegionConfig(region: NigerRegion): NigerRegionConfig {
  return NIGER_REGIONS_CONFIG[region];
}

/**
 * Get localized region name.
 * 
 * @param region - The Niger region
 * @param language - Display language
 * @returns Localized region name
 */
export function getRegionName(
  region: NigerRegion,
  language: 'hausa' | 'french' = 'french'
): string {
  const config = NIGER_REGIONS_CONFIG[region];
  return language === 'hausa' ? config.nameHausa : config.nameFrench;
}

/**
 * Get regions sorted by distance from Niamey.
 * 
 * @returns Array of regions sorted by distance from Niamey
 */
export function getRegionsByDistanceFromNiamey(): NigerRegion[] {
  return Object.values(NIGER_REGIONS_CONFIG)
    .sort((a, b) => a.distanceFromNiameyKm - b.distanceFromNiameyKm)
    .map(config => config.region);
}

/**
 * Get regions by network coverage quality.
 * 
 * @param coverageLevel - Minimum network coverage level
 * @returns Array of regions meeting coverage criteria
 */
export function getRegionsByCoverage(
  coverageLevel: 'excellent' | 'good' | 'fair' | 'limited'
): NigerRegion[] {
  const coverageLevels = ['limited', 'fair', 'good', 'excellent'];
  const minLevel = coverageLevels.indexOf(coverageLevel);
  
  return Object.values(NIGER_REGIONS_CONFIG)
    .filter(config => coverageLevels.indexOf(config.networkCoverage) >= minLevel)
    .map(config => config.region);
}

/**
 * Get regions by healthcare accessibility.
 * 
 * @param accessibilityLevel - Minimum accessibility level
 * @returns Array of regions meeting accessibility criteria
 */
export function getRegionsByHealthcareAccessibility(
  accessibilityLevel: 'very_low' | 'low' | 'medium' | 'high'
): NigerRegion[] {
  const accessibilityLevels = ['very_low', 'low', 'medium', 'high'];
  const minLevel = accessibilityLevels.indexOf(accessibilityLevel);
  
  return Object.values(NIGER_REGIONS_CONFIG)
    .filter(config => 
      accessibilityLevels.indexOf(config.healthcareContext.accessibilityRating) >= minLevel
    )
    .map(config => config.region);
}

/**
 * Get total healthcare facilities by region.
 * 
 * @param region - The Niger region
 * @returns Total count of healthcare facilities
 */
export function getTotalHealthcareFacilities(region: NigerRegion): number {
  const config = NIGER_REGIONS_CONFIG[region];
  const { publicHospitals, healthCenters, healthPosts } = config.healthcareContext;
  
  return publicHospitals + healthCenters + healthPosts;
}

/**
 * Get regions by primary language.
 * 
 * @param language - Primary language to filter by
 * @returns Array of regions where language is primary
 */
export function getRegionsByLanguage(language: string): NigerRegion[] {
  return Object.values(NIGER_REGIONS_CONFIG)
    .filter(config => config.primaryLanguages.includes(language))
    .map(config => config.region);
}

/**
 * Get population statistics for all regions.
 * 
 * @returns Object with population statistics
 */
export function getRegionPopulationStats(): {
  totalPopulation: number;
  averagePopulation: number;
  mostPopulousRegion: NigerRegion;
  leastPopulousRegion: NigerRegion;
} {
  const configs = Object.values(NIGER_REGIONS_CONFIG);
  const populations = configs.map(config => config.population);
  
  const totalPopulation = populations.reduce((sum, pop) => sum + pop, 0);
  const averagePopulation = totalPopulation / populations.length;
  
  const maxPop = Math.max(...populations);
  const minPop = Math.min(...populations);
  
  const mostPopulousRegion = configs.find(config => config.population === maxPop)!.region;
  const leastPopulousRegion = configs.find(config => config.population === minPop)!.region;
  
  return {
    totalPopulation,
    averagePopulation,
    mostPopulousRegion,
    leastPopulousRegion
  };
}