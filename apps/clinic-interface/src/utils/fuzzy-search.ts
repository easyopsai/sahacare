// Fuzzy Search Utilities for Niger Healthcare - Hausa/French Support
// Optimized for clinic receptionist workflow with typo tolerance

/**
 * Character mappings for common Niger name variations
 */
const NIGER_CHARACTER_MAPPINGS: Record<string, string[]> = {
  // Hausa special characters and common variations
  'ƙ': ['k', 'q', 'c'],
  'ɓ': ['b', 'p'],
  'ɗ': ['d', 't'],
  'ƴ': ['y', 'i'],
  'ɽ': ['r', 'l'],
  
  // French accents and common variations
  'é': ['e', 'è', 'ê'],
  'è': ['e', 'é', 'ê'],
  'ê': ['e', 'é', 'è'],
  'à': ['a', 'á', 'â'],
  'ç': ['c', 's'],
  'ù': ['u', 'ú', 'û'],
  'î': ['i', 'í', 'ì'],
  'ô': ['o', 'ó', 'ò'],
  
  // Common name consonant confusion in Niger
  'b': ['p', 'ɓ'],
  'p': ['b', 'ɓ'],
  'd': ['t', 'ɗ'],
  't': ['d', 'ɗ'],
  'k': ['c', 'q', 'ƙ'],
  'c': ['k', 'q', 'ƙ'],
  'v': ['f', 'w'],
  'f': ['v', 'ph'],
  
  // Vowel variations common in transcription
  'i': ['y', 'e', 'ƴ'],
  'y': ['i', 'j', 'ƴ'],
  'u': ['ou', 'w'],
  'o': ['au', 'aw']
};

/**
 * Common phonetic patterns in Niger names
 */
const PHONETIC_PATTERNS: Array<[RegExp, string]> = [
  // Hausa phonetic patterns
  [/^kw/i, 'qu'],
  [/^qu/i, 'kw'],
  [/sh/i, 'ch'],
  [/ch/i, 'sh'],
  [/ts/i, 'ch'],
  
  // French phonetic patterns  
  [/ph/i, 'f'],
  [/gh/i, 'g'],
  [/th/i, 't'],
  [/tion$/i, 'sion'],
  [/sion$/i, 'tion'],
  
  // Common Niger name endings
  [/ou$/i, 'u'],
  [/aw$/i, 'o'],
  [/ay$/i, 'ai'],
];

/**
 * Levenshtein distance algorithm optimized for short names
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  
  // Handle empty strings
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  
  // Initialize matrix
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  // Fill matrix
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

/**
 * Normalize text for consistent search matching
 */
export function normalizeSearchTerm(text: string): string {
  let normalized = text.toLowerCase().trim();
  
  // Apply phonetic patterns
  PHONETIC_PATTERNS.forEach(([pattern, replacement]) => {
    normalized = normalized.replace(pattern, replacement);
  });
  
  // Remove common prefixes/suffixes that may vary
  normalized = normalized.replace(/^(mr|mrs|miss|dr|docteur|malam|hajiya)\.?\s+/i, '');
  normalized = normalized.replace(/\s+(jr|sr|ii|iii)\.?$/i, '');
  
  // Normalize whitespace
  normalized = normalized.replace(/\s+/g, ' ').trim();
  
  return normalized;
}

/**
 * Generate character variants for a given character
 */
function getCharacterVariants(char: string): string[] {
  const lowerChar = char.toLowerCase();
  return NIGER_CHARACTER_MAPPINGS[lowerChar] || [lowerChar];
}

/**
 * Calculate fuzzy match score between search term and target
 * Returns score from 0-100 (100 = exact match)
 */
export function calculateFuzzyScore(searchTerm: string, target: string): number {
  const normalizedSearch = normalizeSearchTerm(searchTerm);
  const normalizedTarget = normalizeSearchTerm(target);
  
  // Exact match gets perfect score
  if (normalizedSearch === normalizedTarget) return 100;
  
  // Empty search matches nothing
  if (normalizedSearch.length === 0) return 0;
  
  // Check for exact substring match
  if (normalizedTarget.includes(normalizedSearch)) {
    return 90 - (normalizedTarget.length - normalizedSearch.length);
  }
  
  // Check if search term is at the beginning (common pattern)
  if (normalizedTarget.startsWith(normalizedSearch)) {
    return 85 - (normalizedTarget.length - normalizedSearch.length);
  }
  
  // Calculate Levenshtein distance
  const distance = levenshteinDistance(normalizedSearch, normalizedTarget);
  const maxLength = Math.max(normalizedSearch.length, normalizedTarget.length);
  
  // Convert distance to similarity score
  const similarity = 1 - (distance / maxLength);
  
  // Apply character variation bonus
  let characterBonus = 0;
  for (let i = 0; i < Math.min(normalizedSearch.length, normalizedTarget.length); i++) {
    const searchChar = normalizedSearch[i];
    const targetChar = normalizedTarget[i];
    const searchVariants = getCharacterVariants(searchChar);
    
    if (searchVariants.includes(targetChar)) {
      characterBonus += 0.1;
    }
  }
  
  return Math.min(100, Math.round((similarity + characterBonus) * 100));
}

/**
 * Fuzzy search algorithm for patient names with Niger-specific optimizations
 */
export function fuzzySearchPatients<T extends { firstName: string; lastName: string; phoneNumber?: string; medicalRecordNumber?: string }>(
  patients: T[],
  searchTerm: string,
  options: {
    minScore?: number;
    maxResults?: number;
    includePhoneSearch?: boolean;
  } = {}
): Array<T & { matchScore: number; matchType: 'name' | 'phone' | 'record' }> {
  const {
    minScore = 50,
    maxResults = 20,
    includePhoneSearch = true
  } = options;
  
  if (!searchTerm.trim()) return [];
  
  const results: Array<T & { matchScore: number; matchType: 'name' | 'phone' | 'record' }> = [];
  
  patients.forEach(patient => {
    const fullName = `${patient.firstName} ${patient.lastName}`;
    let bestScore = 0;
    let matchType: 'name' | 'phone' | 'record' = 'name';

    // Test full name match
    const fullNameScore = calculateFuzzyScore(searchTerm, fullName);
    if (fullNameScore > bestScore) {
      bestScore = fullNameScore;
      matchType = 'name';
    }

    // Test first name match
    const firstNameScore = calculateFuzzyScore(searchTerm, patient.firstName);
    if (firstNameScore > bestScore) {
      bestScore = firstNameScore;
      matchType = 'name';
    }

    // Test last name match
    const lastNameScore = calculateFuzzyScore(searchTerm, patient.lastName);
    if (lastNameScore > bestScore) {
      bestScore = lastNameScore;
      matchType = 'name';
    }

    // Test medical record number match
    if (patient.medicalRecordNumber) {
      const recordScore = calculateFuzzyScore(searchTerm, patient.medicalRecordNumber);
      if (recordScore > bestScore) {
        bestScore = recordScore;
        matchType = 'record';
      }
    }

    // Test phone number match (if enabled and available)
    if (includePhoneSearch && patient.phoneNumber) {
      const phoneScore = calculatePhoneScore(searchTerm, patient.phoneNumber);
      if (phoneScore > bestScore) {
        bestScore = phoneScore;
        matchType = 'phone';
      }
    }
    
    // Include if score meets minimum threshold
    if (bestScore >= minScore) {
      results.push({
        ...patient,
        matchScore: bestScore,
        matchType
      });
    }
  });
  
  // Sort by score (highest first) and limit results
  return results
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, maxResults);
}

/**
 * Calculate phone number match score
 * Supports partial matching (last 4+ digits) common in Niger
 */
export function calculatePhoneScore(searchTerm: string, phoneNumber: string): number {
  // Extract digits only
  const searchDigits = searchTerm.replace(/\D/g, '');
  const phoneDigits = phoneNumber.replace(/\D/g, '');
  
  // Must have at least 4 digits to match
  if (searchDigits.length < 4) return 0;
  
  // Perfect match
  if (searchDigits === phoneDigits) return 100;
  
  // Check if search term matches end of phone number (last N digits)
  if (phoneDigits.endsWith(searchDigits)) {
    // Score based on how many digits match
    const matchRatio = searchDigits.length / phoneDigits.length;
    return Math.min(95, 60 + (matchRatio * 35));
  }
  
  // Check if phone contains search digits as substring
  if (phoneDigits.includes(searchDigits)) {
    return Math.min(80, 40 + (searchDigits.length * 5));
  }
  
  return 0;
}

/**
 * Debounced search function for performance
 */
export function createDebouncedSearch<T>(
  searchFunction: (term: string) => Promise<T>,
  delay: number = 300
): (term: string) => Promise<T> {
  let timeoutId: NodeJS.Timeout;
  
  return (term: string): Promise<T> => {
    return new Promise((resolve, reject) => {
      clearTimeout(timeoutId);
      
      timeoutId = setTimeout(async () => {
        try {
          const result = await searchFunction(term);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delay);
    });
  };
}

/**
 * Highlight matching characters in search results
 */
export function highlightMatches(text: string, searchTerm: string): string {
  if (!searchTerm.trim()) return text;
  
  const normalizedSearch = normalizeSearchTerm(searchTerm);
  const normalizedText = normalizeSearchTerm(text);
  
  // Find best matching substring
  let bestMatch = { start: -1, length: 0, score: 0 };
  
  for (let i = 0; i <= normalizedText.length - normalizedSearch.length; i++) {
    const substring = normalizedText.substring(i, i + normalizedSearch.length);
    const score = calculateFuzzyScore(normalizedSearch, substring);
    
    if (score > bestMatch.score) {
      bestMatch = { start: i, length: normalizedSearch.length, score };
    }
  }
  
  // Apply highlighting if good match found
  if (bestMatch.score >= 70 && bestMatch.start >= 0) {
    const before = text.substring(0, bestMatch.start);
    const match = text.substring(bestMatch.start, bestMatch.start + bestMatch.length);
    const after = text.substring(bestMatch.start + bestMatch.length);
    
    return `${before}<mark class="search-highlight">${match}</mark>${after}`;
  }
  
  return text;
}