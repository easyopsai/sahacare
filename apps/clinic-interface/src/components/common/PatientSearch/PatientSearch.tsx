import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fuzzySearchPatients, createDebouncedSearch, highlightMatches } from '../../../utils/fuzzy-search';
import SearchResults from './SearchResults';
import RecentPatients from './RecentPatients';
import QuickAddPatient from './QuickAddPatient';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  lastVisitDate?: string;
  medicalRecordNumber?: string;
}

interface PatientSearchProps {
  onPatientSelect: (patient: Patient) => void;
  onQuickAdd: (patientData: Partial<Patient>) => Promise<Patient>;
  currentLanguage: 'hausa' | 'french';
  allPatients?: Patient[]; // Array of all patients for searching
  appointmentContext?: {
    slotId: string;
    date: Date;
    time: string;
    serviceType: string;
  };
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

interface SearchState {
  query: string;
  results: Array<Patient & { matchScore: number; matchType: 'name' | 'phone' | 'record' }>;
  isSearching: boolean;
  showResults: boolean;
  selectedIndex: number;
  recentPatients: Patient[];
  error: string | null;
}

const translations = {
  hausa: {
    searchPlaceholder: 'Nemo majiyyaci (suna ko lambar waya)...',
    noResults: 'Babu sakamakon bincike',
    searching: 'Ana bincike...',
    recent: 'Majiyyatan baya-bayan nan',
    addNew: 'Ƙara sabon majiyyaci',
    lastVisit: 'Ziyara ta ƙarshe',
    phone: 'Waya',
    language: 'Harshe',
    selectPatient: 'Zaɓi majiyyaci',
    error: 'Matsala ta faru wajen bincike',
    tryAgain: 'Sake gwadawa',
    loading: 'Ana loda...'
  },
  french: {
    searchPlaceholder: 'Rechercher un patient (nom ou téléphone)...',
    noResults: 'Aucun résultat trouvé',
    searching: 'Recherche en cours...',
    recent: 'Patients récents',
    addNew: 'Ajouter nouveau patient',
    lastVisit: 'Dernière visite',
    phone: 'Téléphone',
    language: 'Langue',
    selectPatient: 'Sélectionner patient',
    error: 'Erreur lors de la recherche',
    tryAgain: 'Réessayer',
    loading: 'Chargement...'
  }
};

// Mock patients data for development
const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p001',
    firstName: 'Aisha',
    lastName: 'Ibrahim',
    phoneNumber: '+22790123456',
    preferredLanguage: 'hausa',
    lastVisitDate: '2025-08-15',
    medicalRecordNumber: 'MRN001'
  },
  {
    id: 'p002',
    firstName: 'Fatima',
    lastName: 'Moussa',
    phoneNumber: '+22791234567',
    preferredLanguage: 'french',
    lastVisitDate: '2025-08-10',
    medicalRecordNumber: 'MRN002'
  },
  {
    id: 'p003',
    firstName: 'Maryam',
    lastName: 'Usman',
    phoneNumber: '+22792345678',
    preferredLanguage: 'hausa',
    lastVisitDate: '2025-08-12',
    medicalRecordNumber: 'MRN003'
  },
  {
    id: 'p004',
    firstName: 'Aminatou',
    lastName: 'Diallo',
    phoneNumber: '+22793456789',
    preferredLanguage: 'french',
    lastVisitDate: '2025-08-08',
    medicalRecordNumber: 'MRN004'
  },
  {
    id: 'p005',
    firstName: 'Zainab',
    lastName: 'Garba',
    phoneNumber: '+22794567890',
    preferredLanguage: 'hausa',
    lastVisitDate: '2025-08-05',
    medicalRecordNumber: 'MRN005'
  }
];

const PatientSearch: React.FC<PatientSearchProps> = ({
  onPatientSelect,
  onQuickAdd,
  currentLanguage,
  allPatients,
  appointmentContext,
  className = '',
  placeholder,
  disabled = false
}) => {
  const [state, setState] = useState<SearchState>({
    query: '',
    results: [],
    isSearching: false,
    showResults: false,
    selectedIndex: -1,
    recentPatients: [],
    error: null
  });

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const t = translations[currentLanguage];

  // Load recent patients from localStorage
  useEffect(() => {
    const loadRecentPatients = () => {
      try {
        const stored = localStorage.getItem('sahacare_recent_patients');
        if (stored) {
          const recent = JSON.parse(stored);
          // Filter out expired entries (7 days)
          const validRecent = recent.filter((item: any) => {
            const age = Date.now() - new Date(item.timestamp).getTime();
            return age < 7 * 24 * 60 * 60 * 1000; // 7 days
          });
          
          setState(prev => ({
            ...prev,
            recentPatients: validRecent.map((item: any) => item.patient)
          }));
        }
      } catch (error) {
        console.warn('Failed to load recent patients:', error);
      }
    };

    loadRecentPatients();
  }, []);

  // Debounced search function
  const debouncedSearch = useCallback(
    createDebouncedSearch(async (searchTerm: string) => {
      if (!searchTerm.trim()) return [];

      // Use provided patients or fall back to mock data
      const patientsToSearch = allPatients || MOCK_PATIENTS;
      return fuzzySearchPatients(patientsToSearch, searchTerm, {
        minScore: 40,
        maxResults: 10,
        includePhoneSearch: true
      });
    }, 300),
    [allPatients]
  );

  // Handle search input change
  const handleSearchChange = useCallback(async (query: string) => {
    setState(prev => ({ ...prev, query, isSearching: true, error: null }));

    if (!query.trim()) {
      setState(prev => ({
        ...prev,
        results: [],
        showResults: false,
        isSearching: false,
        selectedIndex: -1
      }));
      return;
    }

    try {
      const results = await debouncedSearch(query);
      setState(prev => ({
        ...prev,
        results,
        showResults: true,
        isSearching: false,
        selectedIndex: -1
      }));
    } catch (error) {
      console.error('Search error:', error);
      setState(prev => ({
        ...prev,
        results: [],
        showResults: false,
        isSearching: false,
        error: t.error
      }));
    }
  }, [debouncedSearch, t.error]);

  // Handle patient selection
  const handlePatientSelect = useCallback((patient: Patient) => {
    // Add to recent patients
    const recentEntry = {
      patient,
      timestamp: new Date().toISOString()
    };

    try {
      const stored = localStorage.getItem('sahacare_recent_patients');
      const recent = stored ? JSON.parse(stored) : [];
      
      // Remove existing entry for this patient
      const filtered = recent.filter((item: any) => item.patient.id !== patient.id);
      
      // Add new entry at the beginning
      const updated = [recentEntry, ...filtered].slice(0, 20); // Keep last 20
      
      localStorage.setItem('sahacare_recent_patients', JSON.stringify(updated));
      
      setState(prev => ({
        ...prev,
        recentPatients: updated.map(item => item.patient)
      }));
    } catch (error) {
      console.warn('Failed to save recent patient:', error);
    }

    // Clear search and notify parent
    setState(prev => ({
      ...prev,
      query: '',
      results: [],
      showResults: false,
      selectedIndex: -1
    }));

    onPatientSelect(patient);
  }, [onPatientSelect]);

  // Handle quick add patient
  const handleQuickAdd = useCallback(async (patientData: Partial<Patient>) => {
    try {
      const newPatient = await onQuickAdd(patientData);
      handlePatientSelect(newPatient);
      setShowQuickAdd(false);
    } catch (error) {
      console.error('Quick add failed:', error);
      setState(prev => ({
        ...prev,
        error: currentLanguage === 'hausa' ? 'Ƙara majiyyaci ya kasa' : 'Échec de l\'ajout du patient'
      }));
    }
  }, [onQuickAdd, handlePatientSelect, currentLanguage]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!state.showResults || state.results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setState(prev => ({
          ...prev,
          selectedIndex: Math.min(prev.selectedIndex + 1, prev.results.length - 1)
        }));
        break;

      case 'ArrowUp':
        e.preventDefault();
        setState(prev => ({
          ...prev,
          selectedIndex: Math.max(prev.selectedIndex - 1, -1)
        }));
        break;

      case 'Enter':
        e.preventDefault();
        if (state.selectedIndex >= 0 && state.selectedIndex < state.results.length) {
          handlePatientSelect(state.results[state.selectedIndex]);
        }
        break;

      case 'Escape':
        e.preventDefault();
        setState(prev => ({
          ...prev,
          showResults: false,
          selectedIndex: -1
        }));
        searchInputRef.current?.blur();
        break;
    }
  }, [state.showResults, state.results, state.selectedIndex, handlePatientSelect]);

  // Click outside to close results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setState(prev => ({ ...prev, showResults: false, selectedIndex: -1 }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`patient-search-container relative ${className}`} ref={resultsRef}>
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <input
            ref={searchInputRef}
            type="text"
            value={state.query}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (state.results.length > 0) {
                setState(prev => ({ ...prev, showResults: true }));
              }
            }}
            placeholder={placeholder || t.searchPlaceholder}
            disabled={disabled}
            className="
              w-full px-4 py-3 pr-12
              text-base font-medium
              bg-white border-2 border-gray-300
              rounded-lg shadow-sm
              focus:border-blue-500 focus:ring-2 focus:ring-blue-200
              disabled:bg-gray-100 disabled:cursor-not-allowed
              placeholder-gray-500
              transition-all duration-200
            "
            autoComplete="off"
            spellCheck="false"
          />

          {/* Search Icon */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {state.isSearching ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
            ) : (
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Appointment Context Indicator */}
        {appointmentContext && (
          <div className="mt-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
            {currentLanguage === 'hausa' 
              ? `Alƙawari: ${appointmentContext.time} - ${appointmentContext.serviceType}`
              : `Rendez-vous: ${appointmentContext.time} - ${appointmentContext.serviceType}`
            }
          </div>
        )}
      </div>

      {/* Search Results Dropdown */}
      {state.showResults && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-96 overflow-y-auto">
          {state.error ? (
            <div className="p-4 text-center text-red-600">
              <p className="font-medium">{state.error}</p>
              <button
                onClick={() => handleSearchChange(state.query)}
                className="mt-2 text-sm text-blue-600 hover:underline"
              >
                {t.tryAgain}
              </button>
            </div>
          ) : state.isSearching ? (
            <div className="p-4 text-center text-gray-600">
              <div className="inline-flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                {t.searching}
              </div>
            </div>
          ) : state.results.length > 0 ? (
            <SearchResults
              results={state.results}
              selectedIndex={state.selectedIndex}
              onSelect={handlePatientSelect}
              currentLanguage={currentLanguage}
              searchTerm={state.query}
            />
          ) : state.query.trim() ? (
            <div className="p-4 text-center text-gray-600">
              <p className="mb-3">{t.noResults}</p>
              <button
                onClick={() => setShowQuickAdd(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
              >
                {t.addNew}
              </button>
            </div>
          ) : null}

          {/* Recent Patients (shown when no search query) */}
          {!state.query.trim() && !state.isSearching && state.recentPatients.length > 0 && (
            <RecentPatients
              patients={state.recentPatients}
              onSelect={handlePatientSelect}
              currentLanguage={currentLanguage}
            />
          )}
        </div>
      )}

      {/* Quick Add Patient Modal */}
      {showQuickAdd && (
        <QuickAddPatient
          onAdd={handleQuickAdd}
          onCancel={() => setShowQuickAdd(false)}
          currentLanguage={currentLanguage}
          appointmentContext={appointmentContext}
        />
      )}
    </div>
  );
};

export default PatientSearch;