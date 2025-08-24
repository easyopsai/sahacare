import React, { useState, useEffect, useCallback } from 'react';
import PatientCard from './PatientCard';
import FamilyTreeView from './FamilyTreeView';
import VoiceSearchButton from './VoiceSearchButton';
import PatientEditModal from './PatientEditModal';
import { usePatientSearch } from '../hooks/usePatientSearch';
import { formatNigerPhoneNumber } from '../utils/nigerValidation';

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
  familyRelationships?: FamilyMember[];
  preferredLanguage: 'hausa' | 'french';
  lastVisit?: Date;
  photo?: string;
  culturalConsiderations?: {
    photoConsent: boolean;
    maleStaffOnly?: boolean;
    familyDecisionMaker?: string;
  };
}

interface FamilyMember {
  patientId: string;
  relationship: 'parent' | 'child' | 'spouse' | 'sibling' | 'grandparent' | 'grandchild';
  relationshipHausa: string;
  relationshipFrench: string;
  canMakeDecisions: boolean;
  emergencyContact: boolean;
}

interface PatientSearchInterfaceProps {
  onPatientSelect: (patient: Patient) => void;
  onNewPatient: (patientData: Partial<Patient>) => void;
  onPatientUpdate?: (updatedPatient: Patient) => void;
  currentLanguage: 'hausa' | 'french';
  showFamilyRelationships?: boolean;
  allowVoiceSearch?: boolean;
  recentPatientsLimit?: number;
  searchMode: 'appointment-booking' | 'medical-records' | 'family-linking';
  userRole?: 'receptionist' | 'nurse' | 'doctor' | 'admin';
  canEditPatients?: boolean;
}

const translations = {
  hausa: {
    searchPlaceholder: 'Binciki sunan majiyyaci ko lambar waya',
    voiceSearch: 'Binciki da murya',
    recentPatients: 'Majiyyatan kwanakin nan',
    searchResults: 'Sakamakon bincike',
    newPatient: 'Majiyyaci sabo',
    addNewPatient: 'Ƙara majiyyaci sabo',
    noResults: 'Babu sakamako',
    familyTree: 'Bishiyar iyali',
    lastVisit: 'Ziyara ta ƙarshe',
    phoneNumber: 'Lambar waya',
    preferredLanguage: 'Harshen da ya fi so',
    searchTips: 'Ka iya bincika da suna, lambar waya, ko kalmar suna',
    culturalNote: 'Hoton majiyyaci ya buƙaci izini',
    familyDecisions: 'Mai yanke shawara ga iyali'
  },
  french: {
    searchPlaceholder: 'Rechercher nom du patient ou numéro de téléphone',
    voiceSearch: 'Recherche vocale',
    recentPatients: 'Patients récents',
    searchResults: 'Résultats de recherche',
    newPatient: 'Nouveau patient',
    addNewPatient: 'Ajouter nouveau patient',
    noResults: 'Aucun résultat',
    familyTree: 'Arbre familial',
    lastVisit: 'Dernière visite',
    phoneNumber: 'Numéro de téléphone',
    preferredLanguage: 'Langue préférée',
    searchTips: 'Recherchez par nom, numéro de téléphone ou partie du nom',
    culturalNote: 'Photo du patient nécessite consentement',
    familyDecisions: 'Décideur familial'
  }
};

const PatientSearchInterface: React.FC<PatientSearchInterfaceProps> = ({
  onPatientSelect,
  onNewPatient,
  onPatientUpdate,
  currentLanguage,
  showFamilyRelationships = true,
  allowVoiceSearch = true,
  recentPatientsLimit = 5,
  searchMode,
  userRole,
  canEditPatients = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showFamilyTree, setShowFamilyTree] = useState(false);
  const [isVoiceSearchActive, setIsVoiceSearchActive] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const {
    searchResults,
    recentPatients,
    isSearching,
    searchPatients,
    clearSearch
  } = usePatientSearch();
  
  const t = translations[currentLanguage];

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length > 1) {
        searchPatients(searchQuery, {
          threshold: 0.3, // Very forgiving search
          includePhoneNumbers: true,
          includeFamilyNames: true,
          searchHausaVariations: currentLanguage === 'hausa',
          searchFrenchVariations: currentLanguage === 'french',
          maxResults: 10
        });
      } else if (searchQuery.trim().length === 0) {
        clearSearch();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, currentLanguage, searchPatients, clearSearch]);

  // Handle voice search result
  const handleVoiceSearchResult = useCallback((transcript: string) => {
    setSearchQuery(transcript);
    setIsVoiceSearchActive(false);
  }, []);

  // Format phone number for Niger
  const formatNigerPhone = (phone: string): string => {
    // Remove any non-digits
    const cleaned = phone.replace(/\D/g, '');
    
    // Niger numbers: +227 XX XX XX XX
    if (cleaned.startsWith('227')) {
      const number = cleaned.substring(3);
      return `+227 ${number.substring(0, 2)} ${number.substring(2, 4)} ${number.substring(4, 6)} ${number.substring(6, 8)}`;
    } else if (cleaned.length === 8) {
      return `+227 ${cleaned.substring(0, 2)} ${cleaned.substring(2, 4)} ${cleaned.substring(4, 6)} ${cleaned.substring(6, 8)}`;
    }
    
    return phone;
  };

  // Get patient display name
  const getPatientDisplayName = (patient: Patient): string => {
    if (currentLanguage === 'hausa' && patient.name.hausa) {
      return patient.name.hausa;
    }
    if (currentLanguage === 'french' && patient.name.french) {
      return patient.name.french;
    }
    // Fallback to preferred name
    return patient.name[patient.name.preferred] || patient.name.hausa || patient.name.french || 'Unknown';
  };

  // Handle patient selection
  const handlePatientClick = (patient: Patient) => {
    setSelectedPatient(patient);
    
    if (searchMode === 'family-linking' && showFamilyRelationships && patient.familyRelationships?.length) {
      setShowFamilyTree(true);
    } else {
      onPatientSelect(patient);
    }
  };

  // Create new patient from search query
  const handleNewPatientFromSearch = () => {
    const newPatientData: Partial<Patient> = {};
    
    // Try to parse search query
    if (searchQuery.includes('+227') || /^\d{8}$/.test(searchQuery.replace(/\s/g, ''))) {
      // Looks like a phone number
      newPatientData.phoneNumber = formatNigerPhoneNumber(searchQuery);
    } else {
      // Treat as name
      newPatientData.name = {
        [currentLanguage]: searchQuery.trim(),
        preferred: currentLanguage
      };
    }
    
    newPatientData.preferredLanguage = currentLanguage;
    onNewPatient(newPatientData);
  };

  // Handle patient edit
  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setIsEditModalOpen(true);
  };

  // Handle patient update
  const handlePatientUpdate = async (updatedPatient: Patient) => {
    try {
      if (onPatientUpdate) {
        await onPatientUpdate(updatedPatient);
      }
      
      // Update local state if the patient is in current results
      // This would typically be handled by the parent component's data refresh
      setIsEditModalOpen(false);
      setEditingPatient(null);
    } catch (error) {
      console.error('Failed to update patient:', error);
      // Handle error - could show toast notification
    }
  };

  // Determine edit permissions
  const canUserEditPatients = canEditPatients || 
    userRole === 'receptionist' || 
    userRole === 'nurse' || 
    userRole === 'doctor' || 
    userRole === 'admin';

  const displayResults = searchQuery.trim() ? searchResults : recentPatients.slice(0, recentPatientsLimit);

  return (
    <div className="patient-search-interface bg-white rounded-lg shadow-lg p-6">
      {/* Search Header */}
      <div className="search-header mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {searchMode === 'appointment-booking' ? 
            (currentLanguage === 'hausa' ? 'Zaɓi Majiyyaci' : 'Sélectionner Patient') :
            (currentLanguage === 'hausa' ? 'Binciken Majiyyaci' : 'Recherche Patient')
          }
        </h2>

        {/* Search Input with Voice */}
        <div className="search-input-container relative">
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoComplete="off"
              />
              
              {/* Search Loading Indicator */}
              {isSearching && (
                <div className="absolute right-3 top-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>

            {/* Voice Search Button */}
            {allowVoiceSearch && (
              <VoiceSearchButton
                onResult={handleVoiceSearchResult}
                currentLanguage={currentLanguage}
                isActive={isVoiceSearchActive}
                onActiveChange={setIsVoiceSearchActive}
              />
            )}
          </div>

          {/* Search Tips */}
          <div className="mt-2 text-sm text-gray-500">
            {t.searchTips}
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="search-results">
        {/* Section Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {searchQuery.trim() ? t.searchResults : t.recentPatients}
            <span className="ml-2 text-sm text-gray-500">
              ({displayResults.length})
            </span>
          </h3>

          {/* Add New Patient Button */}
          {searchQuery.trim() && displayResults.length === 0 && (
            <button
              onClick={handleNewPatientFromSearch}
              className="min-w-[44px] min-h-[44px] px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              ➕ {t.addNewPatient}
            </button>
          )}
        </div>

        {/* Patient Cards */}
        <div className="patient-cards-grid space-y-3">
          {displayResults.map(patient => (
            <PatientCard
              key={patient.id}
              patient={patient}
              onClick={() => handlePatientClick(patient)}
              onEdit={canUserEditPatients ? handleEditPatient : undefined}
              currentLanguage={currentLanguage}
              showFamilyIndicator={showFamilyRelationships}
              canEdit={canUserEditPatients}
            />
          ))}

          {/* No Results */}
          {displayResults.length === 0 && searchQuery.trim() && (
            <div className="no-results text-center py-12">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                {t.noResults}
              </h3>
              <p className="text-gray-500 mb-6">
                {currentLanguage === 'hausa' 
                  ? `Babu majiyyaci da ya dace da "${searchQuery}"`
                  : `Aucun patient trouvé pour "${searchQuery}"`
                }
              </p>
              <button
                onClick={handleNewPatientFromSearch}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t.newPatient}
              </button>
            </div>
          )}

          {/* Empty Recent Patients */}
          {displayResults.length === 0 && !searchQuery.trim() && (
            <div className="empty-recent text-center py-8">
              <div className="text-4xl mb-4">📋</div>
              <p className="text-gray-500">
                {currentLanguage === 'hausa' 
                  ? 'Babu majiyyatan kwanakin nan'
                  : 'Aucun patient récent'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Family Tree Modal */}
      {showFamilyTree && selectedPatient && (
        <FamilyTreeView
          patient={selectedPatient}
          onPatientSelect={onPatientSelect}
          onClose={() => {
            setShowFamilyTree(false);
            setSelectedPatient(null);
          }}
          currentLanguage={currentLanguage}
        />
      )}

      {/* Cultural Considerations Note */}
      <div className="cultural-note mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-2 text-sm text-blue-800">
          <span className="text-base">ℹ️</span>
          <div>
            <p className="font-medium mb-1">{t.culturalNote}</p>
            <p className="text-blue-700">
              {currentLanguage === 'hausa'
                ? 'Hoto da bayanan majiyyaci suna buƙatar izini bisa ga al\'adun Musulunci'
                : 'Photos et données des patients nécessitent consentement selon traditions islamiques'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Patient Edit Modal */}
      {editingPatient && (
        <PatientEditModal
          patient={editingPatient}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingPatient(null);
          }}
          onSave={handlePatientUpdate}
          currentLanguage={currentLanguage}
        />
      )}
    </div>
  );
};

export default PatientSearchInterface;