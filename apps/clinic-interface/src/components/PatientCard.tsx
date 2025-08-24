import React from 'react';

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

interface PatientCardProps {
  patient: Patient;
  onClick: () => void;
  onEdit?: (patient: Patient) => void;
  currentLanguage: 'hausa' | 'french';
  showFamilyIndicator?: boolean;
  canEdit?: boolean;
}

const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onClick,
  onEdit,
  currentLanguage,
  showFamilyIndicator = true,
  canEdit = false
}) => {
  // Get display name based on current language
  const getDisplayName = (): string => {
    if (currentLanguage === 'hausa' && patient.name.hausa) {
      return patient.name.hausa;
    }
    if (currentLanguage === 'french' && patient.name.french) {
      return patient.name.french;
    }
    return patient.name[patient.name.preferred] || 'Unknown';
  };

  // Format last visit date
  const formatLastVisit = (date: Date): string => {
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return currentLanguage === 'hausa' ? 'Yau' : 'Aujourd\'hui';
    } else if (diffDays === 1) {
      return currentLanguage === 'hausa' ? 'Jiya' : 'Hier';
    } else if (diffDays < 7) {
      return currentLanguage === 'hausa' ? `${diffDays} kwanakin da suka wuce` : `Il y a ${diffDays} jours`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return currentLanguage === 'hausa' ? `${weeks} makonni da suka wuce` : `Il y a ${weeks} semaines`;
    } else {
      return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR');
    }
  };

  // Format phone number
  const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('227') && cleaned.length === 11) {
      return `+227 ${cleaned.substring(3, 5)} ${cleaned.substring(5, 7)} ${cleaned.substring(7, 9)} ${cleaned.substring(9, 11)}`;
    }
    return phone;
  };

  // Get gender icon
  const getGenderIcon = (): string => {
    return patient.gender === 'male' ? '👨' : '👩';
  };

  // Get language flag
  const getLanguageFlag = (): string => {
    return patient.preferredLanguage === 'hausa' ? '🇳🇪' : '🇫🇷';
  };

  return (
    <div
      onClick={onClick}
      className="patient-card bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 cursor-pointer transition-all duration-200 transform hover:-translate-y-1"
    >
      <div className="flex items-start space-x-4">
        {/* Patient Photo or Avatar */}
        <div className="flex-shrink-0">
          {patient.photo && patient.culturalConsiderations?.photoConsent ? (
            <img
              src={patient.photo}
              alt={`${getDisplayName()} profile`}
              className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl border-2 border-gray-300">
              {getGenderIcon()}
            </div>
          )}
        </div>

        {/* Patient Information */}
        <div className="flex-1 min-w-0">
          {/* Name and Language */}
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {getDisplayName()}
            </h3>
            <div className="flex items-center space-x-1 text-sm">
              <span>{getLanguageFlag()}</span>
              <span className="text-gray-500">
                {patient.preferredLanguage === 'hausa' ? 'HA' : 'FR'}
              </span>
            </div>
          </div>

          {/* Phone Number */}
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <span className="mr-2">📞</span>
            <span className="font-mono">{formatPhone(patient.phoneNumber)}</span>
          </div>

          {/* Last Visit */}
          {patient.lastVisit && (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <span className="mr-2">📅</span>
              <span>
                {currentLanguage === 'hausa' ? 'Ziyara ta ƙarshe' : 'Dernière visite'}: 
                <span className="ml-1 font-medium">
                  {formatLastVisit(patient.lastVisit)}
                </span>
              </span>
            </div>
          )}

          {/* Cultural Considerations */}
          <div className="flex items-center space-x-3 text-xs">
            {/* Photo Consent */}
            <div className={`px-2 py-1 rounded ${
              patient.culturalConsiderations?.photoConsent 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              📸 {patient.culturalConsiderations?.photoConsent ? '✅' : '❌'}
            </div>

            {/* Male Staff Only */}
            {patient.culturalConsiderations?.maleStaffOnly && (
              <div className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                👨‍⚕️ {currentLanguage === 'hausa' ? 'Likita namiji kawai' : 'Personnel masculin'}
              </div>
            )}

            {/* Family Decision Maker */}
            {patient.culturalConsiderations?.familyDecisionMaker && (
              <div className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                👥 {currentLanguage === 'hausa' ? 'Mai yanke shawara' : 'Décideur'}
              </div>
            )}
          </div>
        </div>

        {/* Family Indicator */}
        {showFamilyIndicator && patient.familyRelationships && patient.familyRelationships.length > 0 && (
          <div className="flex-shrink-0">
            <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded-lg text-xs font-medium">
              👨‍👩‍👧‍👦 {patient.familyRelationships.length}
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions Bar */}
      <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
        <div className="flex space-x-2">
          {/* Primary Language Badge */}
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
            {patient.name.preferred === 'hausa' ? 'Hausa' : 'Français'} 
            {currentLanguage === 'hausa' ? ' na farko' : ' principal'}
          </span>
          
          {/* Gender Badge */}
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
            {patient.gender === 'male' 
              ? (currentLanguage === 'hausa' ? 'Namiji' : 'Homme')
              : (currentLanguage === 'hausa' ? 'Mace' : 'Femme')
            }
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          {canEdit && onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(patient);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors duration-200 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label={currentLanguage === 'hausa' ? `Gyara bayanin ${getDisplayName()}` : `Modifier ${getDisplayName()}`}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span className="hidden sm:inline">
                {currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
              </span>
            </button>
          )}
          
          {/* Action Arrow */}
          <div className="text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Accessibility Label */}
      <div className="sr-only">
        Patient: {getDisplayName()}, 
        Phone: {formatPhone(patient.phoneNumber)}, 
        Language: {patient.preferredLanguage === 'hausa' ? 'Hausa' : 'French'}, 
        Gender: {patient.gender}
        {patient.lastVisit && `, Last visit: ${formatLastVisit(patient.lastVisit)}`}
        {patient.familyRelationships?.length && `, ${patient.familyRelationships.length} family members`}
      </div>
    </div>
  );
};

export default PatientCard;