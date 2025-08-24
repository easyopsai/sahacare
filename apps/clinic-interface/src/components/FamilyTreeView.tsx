import React from 'react';

interface Patient {
  id: string;
  name: {
    hausa?: string;
    french?: string;
    preferred: 'hausa' | 'french';
  };
  phoneNumber: string;
  gender: 'male' | 'female';
  familyRelationships?: FamilyMember[];
  preferredLanguage: 'hausa' | 'french';
}

interface FamilyMember {
  patientId: string;
  relationship: 'parent' | 'child' | 'spouse' | 'sibling' | 'grandparent' | 'grandchild';
  relationshipHausa: string;
  relationshipFrench: string;
  canMakeDecisions: boolean;
  emergencyContact: boolean;
}

interface FamilyTreeViewProps {
  patient: Patient;
  onPatientSelect: (patient: Patient) => void;
  onClose: () => void;
  currentLanguage: 'hausa' | 'french';
}

const relationshipTranslations = {
  hausa: {
    parent: 'Uban/Uwar',
    child: 'Ɗa/Ɗiya',
    spouse: 'Miji/Mata',
    sibling: 'Ɗan\'uwa/\'Yar\'uwa',
    grandparent: 'Kaka/Kaka',
    grandchild: 'Jika',
    familyTree: 'Bishiyar Iyali',
    canMakeDecisions: 'Yana iya yanke shawara',
    emergencyContact: 'Lambar gaggawa',
    selectPatient: 'Zaɓi majiyyaci',
    close: 'Rufe'
  },
  french: {
    parent: 'Parent',
    child: 'Enfant',
    spouse: 'Conjoint(e)',
    sibling: 'Frère/Sœur',
    grandparent: 'Grand-parent',
    grandchild: 'Petit-enfant',
    familyTree: 'Arbre Familial',
    canMakeDecisions: 'Peut prendre des décisions',
    emergencyContact: 'Contact d\'urgence',
    selectPatient: 'Sélectionner patient',
    close: 'Fermer'
  }
};

// Mock family data for demonstration
const mockFamilyData: { [key: string]: Patient } = {
  '2': {
    id: '2',
    name: {
      hausa: 'Ibrahim Souley',
      french: 'Ibrahim Souley',
      preferred: 'hausa'
    },
    phoneNumber: '+227 89 87 65 43',
    gender: 'male',
    preferredLanguage: 'hausa'
  },
  '6': {
    id: '6',
    name: {
      hausa: 'Zainab Souley',
      french: 'Zainab Souley',
      preferred: 'hausa'
    },
    phoneNumber: '+227 91 23 45 67',
    gender: 'female',
    preferredLanguage: 'hausa'
  }
};

const FamilyTreeView: React.FC<FamilyTreeViewProps> = ({
  patient,
  onPatientSelect,
  onClose,
  currentLanguage
}) => {
  const t = relationshipTranslations[currentLanguage];

  const getPatientDisplayName = (patient: Patient): string => {
    if (currentLanguage === 'hausa' && patient.name.hausa) {
      return patient.name.hausa;
    }
    if (currentLanguage === 'french' && patient.name.french) {
      return patient.name.french;
    }
    return patient.name[patient.name.preferred] || 'Unknown';
  };

  const getRelationshipIcon = (relationship: string): string => {
    switch (relationship) {
      case 'parent':
        return '👨‍👩';
      case 'child':
        return '👶';
      case 'spouse':
        return '💑';
      case 'sibling':
        return '👫';
      case 'grandparent':
        return '👴👵';
      case 'grandchild':
        return '🧒';
      default:
        return '👤';
    }
  };

  const getRelationshipLabel = (member: FamilyMember): string => {
    return currentLanguage === 'hausa' ? member.relationshipHausa : member.relationshipFrench;
  };

  // Group family members by relationship type
  const groupedRelationships = patient.familyRelationships?.reduce((groups, member) => {
    const type = member.relationship;
    if (!groups[type]) {
      groups[type] = [];
    }
    groups[type].push(member);
    return groups;
  }, {} as { [key: string]: FamilyMember[] }) || {};

  const relationshipOrder = ['parent', 'spouse', 'child', 'sibling', 'grandparent', 'grandchild'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="family-tree-modal bg-white rounded-lg shadow-xl max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="modal-header flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <span className="mr-3">👨‍👩‍👧‍👦</span>
            {t.familyTree}
          </h2>
          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] text-gray-500 hover:text-gray-700 text-2xl"
            aria-label={t.close}
          >
            ✕
          </button>
        </div>

        {/* Central Patient */}
        <div className="modal-content p-6">
          <div className="central-patient mb-8">
            <div className="flex justify-center">
              <div className="bg-blue-600 text-white p-6 rounded-lg shadow-lg">
                <div className="text-center">
                  <div className="text-4xl mb-2">
                    {patient.gender === 'male' ? '👨' : '👩'}
                  </div>
                  <div className="text-xl font-bold mb-2">
                    {getPatientDisplayName(patient)}
                  </div>
                  <div className="text-sm opacity-90">
                    {currentLanguage === 'hausa' ? 'Majiyyaci na asali' : 'Patient principal'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Family Relationships */}
          <div className="family-relationships space-y-6">
            {relationshipOrder.map(relationshipType => {
              const members = groupedRelationships[relationshipType];
              if (!members || members.length === 0) return null;

              return (
                <div key={relationshipType} className="relationship-group">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2 text-2xl">
                      {getRelationshipIcon(relationshipType)}
                    </span>
                    {t[relationshipType as keyof typeof t] || relationshipType}
                    <span className="ml-2 text-sm text-gray-500">
                      ({members.length})
                    </span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {members.map(member => {
                      const familyPatient = mockFamilyData[member.patientId];
                      if (!familyPatient) return null;

                      return (
                        <div
                          key={member.patientId}
                          className="family-member-card bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                          onClick={() => onPatientSelect(familyPatient)}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="text-2xl">
                              {familyPatient.gender === 'male' ? '👨' : '👩'}
                            </div>
                            
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900 mb-1">
                                {getPatientDisplayName(familyPatient)}
                              </div>
                              
                              <div className="text-sm text-gray-600 mb-2">
                                {getRelationshipLabel(member)}
                              </div>
                              
                              <div className="text-xs text-gray-500 mb-2">
                                📞 {familyPatient.phoneNumber}
                              </div>

                              {/* Relationship Attributes */}
                              <div className="flex flex-wrap gap-1">
                                {member.canMakeDecisions && (
                                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                    ⚖️ {currentLanguage === 'hausa' ? 'Shawara' : 'Décisions'}
                                  </span>
                                )}
                                
                                {member.emergencyContact && (
                                  <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">
                                    🚨 {currentLanguage === 'hausa' ? 'Gaggawa' : 'Urgence'}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-blue-600">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {Object.keys(groupedRelationships).length === 0 && (
            <div className="empty-family text-center py-12">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                {currentLanguage === 'hausa' 
                  ? 'Babu iyali da aka yi rajista'
                  : 'Aucune famille enregistrée'
                }
              </h3>
              <p className="text-gray-500">
                {currentLanguage === 'hausa'
                  ? 'Wannan majiyyaci bai sami iyali da aka yi rajista ba'
                  : 'Ce patient n\'a pas de famille enregistrée'
                }
              </p>
            </div>
          )}

          {/* Cultural Note */}
          <div className="cultural-note mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start space-x-2 text-sm text-yellow-800">
              <span className="text-base">ℹ️</span>
              <div>
                <p className="font-medium mb-1">
                  {currentLanguage === 'hausa' 
                    ? 'Bayanin al\'ada'
                    : 'Note culturelle'
                  }
                </p>
                <p>
                  {currentLanguage === 'hausa'
                    ? 'A ƙasar Niger, iyali na da mahimmanci wajen yanke shawarar lafiya. Majiyyatan da ke da alamar "Shawara" na iya yanke shawara don wasu membobin iyali.'
                    : 'Au Niger, la famille joue un rôle important dans les décisions de santé. Les patients avec l\'indicateur "Décisions" peuvent prendre des décisions pour d\'autres membres de la famille.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FamilyTreeView;