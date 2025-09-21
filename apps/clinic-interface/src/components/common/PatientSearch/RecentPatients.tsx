import React from 'react';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  lastVisitDate?: string;
  medicalRecordNumber?: string;
}

interface RecentPatientsProps {
  patients: Patient[];
  onSelect: (patient: Patient) => void;
  currentLanguage: 'hausa' | 'french';
}

const translations = {
  hausa: {
    recentPatients: 'Majiyyatan baya-bayan nan',
    selectFromRecent: 'Zaɓi daga majiyyatan baya-bayan nan',
    lastVisit: 'Ziyara ta ƙarshe',
    phone: 'Waya',
    language: 'Harshe',
    noRecentPatients: 'Babu majiyyatan baya-bayan nan',
    clickToSelect: 'Latsa don zaɓa',
    hausa: 'Hausa',
    french: 'Faransa'
  },
  french: {
    recentPatients: 'Patients récents',
    selectFromRecent: 'Sélectionner parmi les patients récents',
    lastVisit: 'Dernière visite',
    phone: 'Téléphone',
    language: 'Langue',
    noRecentPatients: 'Aucun patient récent',
    clickToSelect: 'Cliquer pour sélectionner',
    hausa: 'Haoussa',
    french: 'Français'
  }
};

const RecentPatients: React.FC<RecentPatientsProps> = ({
  patients,
  onSelect,
  currentLanguage
}) => {
  const t = translations[currentLanguage];

  const formatLastVisit = (dateString?: string): string => {
    if (!dateString) return '--';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return currentLanguage === 'hausa' ? 'Yau' : 'Aujourd\'hui';
      } else if (diffDays === 1) {
        return currentLanguage === 'hausa' ? 'Jiya' : 'Hier';
      } else if (diffDays < 7) {
        return `${diffDays} ${currentLanguage === 'hausa' ? 'kwanaki' : 'jours'}`;
      } else {
        return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-Latn-NG' : 'fr-FR', {
          month: 'short',
          day: 'numeric'
        });
      }
    } catch {
      return '--';
    }
  };

  const formatPhoneNumber = (phone: string): string => {
    // Format Niger phone numbers: +227 XX XX XX XX
    if (phone.startsWith('+227')) {
      const digits = phone.slice(4);
      if (digits.length === 8) {
        return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)}`;
      }
    }
    return phone.replace('+227', '');
  };

  const getLanguageFlag = (language: 'hausa' | 'french') => {
    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
          language === 'hausa'
            ? 'bg-orange-100 text-orange-800'
            : 'bg-blue-100 text-blue-800'
        }`}
        title={language === 'hausa' ? t.hausa : t.french}
      >
        {language === 'hausa' ? 'HA' : 'FR'}
      </span>
    );
  };

  if (patients.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm">{t.noRecentPatients}</p>
      </div>
    );
  }

  return (
    <div className="recent-patients">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center">
          <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
          </svg>
          {t.recentPatients}
        </h3>
        <p className="text-xs text-gray-500 mt-1">{t.selectFromRecent}</p>
      </div>

      {/* Recent Patients List */}
      <div className="max-h-64 overflow-y-auto">
        {patients.map((patient, index) => {
          const fullName = `${patient.firstName} ${patient.lastName}`;
          
          return (
            <div
              key={patient.id}
              onClick={() => onSelect(patient)}
              className="
                recent-patient-item px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0
                hover:bg-blue-50 transition-colors duration-150
                focus:bg-blue-50 focus:outline-none
              "
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(patient);
                }
              }}
              aria-label={`${t.clickToSelect} ${fullName}`}
            >
              <div className="flex items-center justify-between">
                {/* Patient Info */}
                <div className="flex-1 min-w-0">
                  {/* Name and Language */}
                  <div className="flex items-center mb-1">
                    <h4 className="text-sm font-semibold text-gray-900 truncate mr-2">
                      {fullName}
                    </h4>
                    {getLanguageFlag(patient.preferredLanguage)}
                  </div>

                  {/* Phone and Last Visit */}
                  <div className="flex items-center text-xs text-gray-600 space-x-4">
                    <div className="flex items-center">
                      <svg className="w-3 h-3 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                      </svg>
                      <span>{formatPhoneNumber(patient.phoneNumber)}</span>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="w-3 h-3 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{formatLastVisit(patient.lastVisitDate)}</span>
                    </div>
                  </div>
                </div>

                {/* Selection Indicator */}
                <div className="ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Medical Record Number */}
              {patient.medicalRecordNumber && (
                <div className="mt-1 text-xs text-gray-400 font-mono">
                  {patient.medicalRecordNumber}
                </div>
              )}

              {/* Accessibility Information */}
              <div className="sr-only">
                Recent patient {fullName}, 
                {t.phone}: {formatPhoneNumber(patient.phoneNumber)}, 
                {t.language}: {patient.preferredLanguage === 'hausa' ? t.hausa : t.french},
                {t.lastVisit}: {formatLastVisit(patient.lastVisitDate)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          {patients.length} {currentLanguage === 'hausa' ? 'majiyyata' : 'patients'}
          {patients.length > 10 && (
            <span className="ml-1">
              ({currentLanguage === 'hausa' ? 'nuna 10 na farko' : 'affichage des 10 premiers'})
            </span>
          )}
        </p>
      </div>
    </div>
  );
};

export default RecentPatients;