import React from 'react';
import { highlightMatches } from '../../../utils/fuzzy-search';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  lastVisitDate?: string;
  medicalRecordNumber?: string;
}

interface SearchResultsProps {
  results: Array<Patient & { matchScore: number; matchType: 'name' | 'phone' | 'record' }>;
  selectedIndex: number;
  onSelect: (patient: Patient) => void;
  currentLanguage: 'hausa' | 'french';
  searchTerm: string;
}

const translations = {
  hausa: {
    lastVisit: 'Ziyara ta ƙarshe',
    phone: 'Waya',
    language: 'Harshe',
    noVisit: 'Bai taɓa zuwa ba',
    matchScore: 'Daidaituwa',
    hausa: 'Hausa',
    french: 'Faransa'
  },
  french: {
    lastVisit: 'Dernière visite',
    phone: 'Téléphone',
    language: 'Langue',
    noVisit: 'Aucune visite',
    matchScore: 'Correspondance',
    hausa: 'Haoussa',
    french: 'Français'
  }
};

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  selectedIndex,
  onSelect,
  currentLanguage,
  searchTerm
}) => {
  const t = translations[currentLanguage];

  const formatLastVisit = (dateString?: string): string => {
    if (!dateString) return t.noVisit;
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-Latn-NG' : 'fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return t.noVisit;
    }
  };

  const formatPhoneNumber = (phone: string): string => {
    // Format Niger phone numbers: +227 XX XX XX XX
    if (phone.startsWith('+227')) {
      const digits = phone.slice(4);
      if (digits.length === 8) {
        return `+227 ${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)}`;
      }
    }
    return phone;
  };

  const getMatchTypeIcon = (matchType: 'name' | 'phone' | 'record') => {
    if (matchType === 'phone') {
      return (
        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
        </svg>
      );
    }
    if (matchType === 'record') {
      return (
        <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
          <path d="M8 6h4v2H8V6zM8 10h4v2H8v-2z" />
        </svg>
      );
    }
    return (
      <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
      </svg>
    );
  };

  const getLanguageFlag = (language: 'hausa' | 'french') => {
    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
          language === 'hausa'
            ? 'bg-orange-100 text-orange-800'
            : 'bg-blue-100 text-blue-800'
        }`}
      >
        {language === 'hausa' ? 'HA' : 'FR'}
      </span>
    );
  };

  return (
    <div className="search-results">
      {results.map((patient, index) => {
        const isSelected = index === selectedIndex;
        const fullName = `${patient.firstName} ${patient.lastName}`;
        
        return (
          <div
            key={patient.id}
            onClick={() => onSelect(patient)}
            className={`
              search-result-item px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0
              transition-colors duration-150
              ${isSelected 
                ? 'bg-blue-50 border-blue-200' 
                : 'hover:bg-gray-50'
              }
            `}
            role="option"
            aria-selected={isSelected}
          >
            <div className="flex items-start justify-between">
              {/* Patient Info */}
              <div className="flex-1 min-w-0">
                {/* Name */}
                <div className="flex items-center mb-1">
                  {getMatchTypeIcon(patient.matchType)}
                  <h4 
                    className="ml-2 text-base font-semibold text-gray-900 truncate"
                    dangerouslySetInnerHTML={{
                      __html: patient.matchType === 'name' 
                        ? highlightMatches(fullName, searchTerm)
                        : fullName
                    }}
                  />
                </div>

                {/* Phone Number */}
                <div className="flex items-center text-sm text-gray-600 mb-1">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  <span 
                    dangerouslySetInnerHTML={{
                      __html: patient.matchType === 'phone'
                        ? highlightMatches(formatPhoneNumber(patient.phoneNumber), searchTerm)
                        : formatPhoneNumber(patient.phoneNumber)
                    }}
                  />
                </div>

                {/* Last Visit */}
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{t.lastVisit}: {formatLastVisit(patient.lastVisitDate)}</span>
                </div>
              </div>

              {/* Language Flag & Match Score */}
              <div className="flex flex-col items-end space-y-2 ml-4">
                {getLanguageFlag(patient.preferredLanguage)}
                
                {/* Match Score (for debugging - can be removed in production) */}
                <div className="text-xs text-gray-400">
                  {Math.round(patient.matchScore)}%
                </div>
              </div>
            </div>

            {/* Medical Record Number */}
            {patient.medicalRecordNumber && (
              <div className="mt-2 text-xs text-gray-500 font-mono">
                MRN: <span
                  dangerouslySetInnerHTML={{
                    __html: patient.matchType === 'record'
                      ? highlightMatches(patient.medicalRecordNumber, searchTerm)
                      : patient.medicalRecordNumber
                  }}
                />
              </div>
            )}

            {/* Accessibility Information */}
            <div className="sr-only">
              Patient {fullName}, {t.phone}: {formatPhoneNumber(patient.phoneNumber)}, 
              {t.language}: {patient.preferredLanguage === 'hausa' ? t.hausa : t.french},
              {t.lastVisit}: {formatLastVisit(patient.lastVisitDate)},
              {t.matchScore}: {Math.round(patient.matchScore)}%
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SearchResults;