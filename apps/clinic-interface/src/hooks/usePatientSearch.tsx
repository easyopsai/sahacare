import { useState, useCallback, useEffect } from 'react';

interface Patient {
  id: string;
  name: {
    hausa?: string;
    french?: string;
    preferred: 'hausa' | 'french';
  };
  phoneNumber: string;
  dateOfBirth?: Date;
  gender: 'male' | 'female';
  familyRelationships?: any[];
  preferredLanguage: 'hausa' | 'french';
  lastVisit?: Date;
  photo?: string;
  culturalConsiderations?: {
    photoConsent: boolean;
    maleStaffOnly?: boolean;
    familyDecisionMaker?: string;
  };
}

interface SearchOptions {
  threshold: number;
  includePhoneNumbers: boolean;
  includeFamilyNames: boolean;
  searchHausaVariations: boolean;
  searchFrenchVariations: boolean;
  maxResults: number;
}

interface PatientSearchHook {
  searchResults: Patient[];
  recentPatients: Patient[];
  isSearching: boolean;
  searchPatients: (query: string, options: SearchOptions) => void;
  clearSearch: () => void;
}

// Mock patient data for Niger healthcare context
const mockPatients: Patient[] = [
  {
    id: '1',
    name: {
      hausa: 'Aisha Mamman',
      french: 'Aisha Mamman',
      preferred: 'hausa'
    },
    phoneNumber: '+227 96 12 34 56',
    gender: 'female',
    preferredLanguage: 'hausa',
    lastVisit: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    culturalConsiderations: {
      photoConsent: true,
      maleStaffOnly: false
    },
    familyRelationships: []
  },
  {
    id: '2',
    name: {
      hausa: 'Ibrahim Souley',
      french: 'Ibrahim Souley',
      preferred: 'hausa'
    },
    phoneNumber: '+227 89 87 65 43',
    gender: 'male',
    preferredLanguage: 'hausa',
    lastVisit: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    culturalConsiderations: {
      photoConsent: false,
      familyDecisionMaker: 'self'
    },
    familyRelationships: [
      {
        patientId: '3',
        relationship: 'child',
        relationshipHausa: 'ɗa',
        relationshipFrench: 'fils',
        canMakeDecisions: false,
        emergencyContact: true
      }
    ]
  },
  {
    id: '3',
    name: {
      hausa: 'Fatima Diallo',
      french: 'Fatima Diallo',
      preferred: 'french'
    },
    phoneNumber: '+227 92 45 67 89',
    gender: 'female',
    preferredLanguage: 'french',
    lastVisit: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
    culturalConsiderations: {
      photoConsent: true,
      maleStaffOnly: true
    },
    familyRelationships: []
  },
  {
    id: '4',
    name: {
      hausa: 'Moussa Amadou',
      french: 'Moussa Amadou',
      preferred: 'hausa'
    },
    phoneNumber: '+227 87 23 45 67',
    gender: 'male',
    preferredLanguage: 'hausa',
    lastVisit: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    culturalConsiderations: {
      photoConsent: false
    },
    familyRelationships: []
  },
  {
    id: '5',
    name: {
      hausa: 'Hadiza Musa',
      french: 'Hadiza Moussa',
      preferred: 'hausa'
    },
    phoneNumber: '+227 94 56 78 90',
    gender: 'female',
    preferredLanguage: 'hausa',
    lastVisit: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 1 month ago
    culturalConsiderations: {
      photoConsent: true,
      familyDecisionMaker: 'husband'
    },
    familyRelationships: []
  }
];

export const usePatientSearch = (): PatientSearchHook => {
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [recentPatients, setRecentPatients] = useState<Patient[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load recent patients on mount
  useEffect(() => {
    // Simulate loading recent patients from local storage or API
    const recent = mockPatients
      .filter(patient => patient.lastVisit)
      .sort((a, b) => {
        if (!a.lastVisit || !b.lastVisit) return 0;
        return b.lastVisit.getTime() - a.lastVisit.getTime();
      });
    setRecentPatients(recent);
  }, []);

  // Normalize text for search (handle Hausa and French variations)
  const normalizeText = useCallback((text: string, language: 'hausa' | 'french'): string => {
    let normalized = text.toLowerCase().trim();
    
    if (language === 'hausa') {
      // Normalize Hausa special characters
      normalized = normalized
        .replace(/ƙ/g, 'k')
        .replace(/ɓ/g, 'b')
        .replace(/ɗ/g, 'd')
        .replace(/ƴ/g, 'y')
        .replace(/'/g, ''); // Remove apostrophes common in Hausa
    } else if (language === 'french') {
      // Normalize French accents
      normalized = normalized
        .replace(/[àáâäå]/g, 'a')
        .replace(/[èéêë]/g, 'e')
        .replace(/[ìíîï]/g, 'i')
        .replace(/[òóôöõ]/g, 'o')
        .replace(/[ùúûü]/g, 'u')
        .replace(/[ç]/g, 'c')
        .replace(/[ñ]/g, 'n');
    }
    
    return normalized;
  }, []);

  // Calculate similarity score (simple string matching)
  const calculateSimilarity = useCallback((query: string, target: string, language: 'hausa' | 'french'): number => {
    const normalizedQuery = normalizeText(query, language);
    const normalizedTarget = normalizeText(target, language);
    
    // Exact match
    if (normalizedQuery === normalizedTarget) return 1.0;
    
    // Contains match
    if (normalizedTarget.includes(normalizedQuery)) return 0.8;
    
    // Starts with match
    if (normalizedTarget.startsWith(normalizedQuery)) return 0.7;
    
    // Word boundaries match
    const queryWords = normalizedQuery.split(' ');
    const targetWords = normalizedTarget.split(' ');
    let matchingWords = 0;
    
    queryWords.forEach(qWord => {
      if (targetWords.some(tWord => tWord.includes(qWord))) {
        matchingWords++;
      }
    });
    
    if (matchingWords > 0) {
      return (matchingWords / queryWords.length) * 0.6;
    }
    
    // Levenshtein distance for fuzzy matching
    const distance = levenshteinDistance(normalizedQuery, normalizedTarget);
    const maxLength = Math.max(normalizedQuery.length, normalizedTarget.length);
    return Math.max(0, (maxLength - distance) / maxLength);
  }, [normalizeText]);

  // Simple Levenshtein distance implementation
  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  // Search patients with fuzzy matching
  const searchPatients = useCallback((query: string, options: SearchOptions) => {
    setIsSearching(true);
    
    // Simulate network delay for realistic feel
    setTimeout(() => {
      const results: { patient: Patient; score: number }[] = [];
      
      mockPatients.forEach(patient => {
        let bestScore = 0;
        
        // Search in names
        if (options.searchHausaVariations && patient.name.hausa) {
          const score = calculateSimilarity(query, patient.name.hausa, 'hausa');
          bestScore = Math.max(bestScore, score);
        }
        
        if (options.searchFrenchVariations && patient.name.french) {
          const score = calculateSimilarity(query, patient.name.french, 'french');
          bestScore = Math.max(bestScore, score);
        }
        
        // Search in phone numbers
        if (options.includePhoneNumbers) {
          const cleanQuery = query.replace(/\D/g, '');
          const cleanPhone = patient.phoneNumber.replace(/\D/g, '');
          
          if (cleanQuery.length >= 4) {
            if (cleanPhone.includes(cleanQuery)) {
              bestScore = Math.max(bestScore, 0.9);
            }
            if (cleanPhone.endsWith(cleanQuery)) {
              bestScore = Math.max(bestScore, 0.95);
            }
          }
        }
        
        // Include family names if available
        if (options.includeFamilyNames && patient.familyRelationships) {
          // This would search family member names in a real implementation
          // For now, just boost score if patient has family relationships
          if (patient.familyRelationships.length > 0) {
            bestScore = bestScore * 1.1;
          }
        }
        
        if (bestScore >= options.threshold) {
          results.push({ patient, score: bestScore });
        }
      });
      
      // Sort by score and limit results
      const sortedResults = results
        .sort((a, b) => b.score - a.score)
        .slice(0, options.maxResults)
        .map(result => result.patient);
      
      setSearchResults(sortedResults);
      setIsSearching(false);
    }, 300);
  }, [calculateSimilarity]);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setIsSearching(false);
  }, []);

  return {
    searchResults,
    recentPatients,
    isSearching,
    searchPatients,
    clearSearch
  };
};