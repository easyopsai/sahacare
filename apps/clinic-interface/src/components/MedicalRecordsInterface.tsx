import React, { useState, useEffect } from 'react';

interface MedicalRecord {
  id: string;
  patientId: string;
  patientName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  phoneNumber: string;
  bloodType?: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  visits: MedicalVisit[];
  vaccinations: Vaccination[];
  familyHistory: FamilyMedicalHistory[];
  preferredLanguage: 'hausa' | 'french';
  lastUpdated: string;
  createdBy: string;
}

interface MedicalVisit {
  id: string;
  date: string;
  doctorName: string;
  chiefComplaint: string;
  symptoms: string[];
  vitalSigns: {
    temperature?: number;
    bloodPressure?: string;
    heartRate?: number;
    weight?: number;
    height?: number;
  };
  diagnosis: string;
  treatment: string;
  medications: Medication[];
  followUpDate?: string;
  notes: string;
  visitType: 'consultation' | 'follow-up' | 'emergency' | 'preventive';
}

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  prescribedDate: string;
}

interface Vaccination {
  vaccine: string;
  date: string;
  nextDue?: string;
  batchNumber?: string;
  administeredBy: string;
  reactions?: string;
}

interface FamilyMedicalHistory {
  relationship: string;
  conditions: string[];
  ageAtDiagnosis?: number;
  notes?: string;
}

interface MedicalRecordsInterfaceProps {
  currentLanguage: 'hausa' | 'french';
  userRole: 'doctor' | 'nurse' | 'receptionist' | 'admin';
  onRecordSelect: (record: MedicalRecord) => void;
}

const MedicalRecordsInterface: React.FC<MedicalRecordsInterfaceProps> = ({
  currentLanguage,
  userRole,
  onRecordSelect
}) => {
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'recent' | 'chronic' | 'allergies' | 'pending'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'lastVisit'>('name');
  const [viewMode, setViewMode] = useState<'list' | 'cards' | 'summary'>('cards');
  const [isAddingVisit, setIsAddingVisit] = useState(false);
  const [newVisit, setNewVisit] = useState<Partial<MedicalVisit>>({
    symptoms: [],
    medications: []
  });

  const t = {
    hausa: {
      medicalRecords: 'Bayanan Likitanci',
      searchPatients: 'Nemo Majiyyata',
      searchPlaceholder: 'Rubuta sunan majiyyaci ko lambar wayar...',
      filterBy: 'Tace ta',
      sortBy: 'Jera ta',
      viewMode: 'Yadda za a gani',
      allRecords: 'Duk Bayanan',
      recentVisits: 'Ziyarorin Kwanan nan',
      chronicConditions: 'Cututtuka Masu Tsawo',
      allergies: 'Abubuwan da ba\'a shan magani',
      pendingFollowUp: 'Ziyarar Bibiya da ke Jira',
      byName: 'Ta Suna',
      byDate: 'Ta Rana',
      byLastVisit: 'Ta Ziyarar Karshe',
      listView: 'Jerin',
      cardsView: 'Katuna',
      summaryView: 'Taƙaitawa',
      
      // Patient Information
      patientInfo: 'Bayanan Majiyyaci',
      personalDetails: 'Cikakkun Bayanan Sirri',
      medicalHistory: 'Tarihin Likitanci',
      visitHistory: 'Tarihin Ziyarori',
      vaccinations: 'Allurar Rigakafi',
      familyHistory: 'Tarihin Iyali',
      
      // Visit Details
      addNewVisit: 'Kara Sabuwar Ziyara',
      visitDate: 'Ranar Ziyara',
      doctorName: 'Sunan Likita',
      chiefComplaint: 'Babban Korafi',
      symptoms: 'Alamun Ciwon',
      addSymptom: 'Kara Alamar Cuta',
      vitalSigns: 'Alamun Rayuwa',
      temperature: 'Zafin Jiki',
      bloodPressure: 'Hawan Jini',
      heartRate: 'Bugun Zuciya',
      weight: 'Nauyi',
      height: 'Tsawo',
      diagnosis: 'Gano Cutar',
      treatment: 'Magani',
      medications: 'Magungunan da aka ba',
      addMedication: 'Kara Magani',
      followUpDate: 'Ranar Bibiya',
      notes: 'Bayanai',
      visitType: 'Nau\'in Ziyara',
      
      // Visit Types
      visitTypes: {
        consultation: 'Dubawa',
        'follow-up': 'Bibiya',
        emergency: 'Gaggawa',
        preventive: 'Kariya'
      },
      
      // Medications
      medicationName: 'Sunan Magani',
      dosage: 'Adadin da za a sha',
      frequency: 'Sau nawa a rana',
      duration: 'Tsawon lokaci',
      instructions: 'Umarnin amfani',
      
      // Actions
      save: 'Ajiye',
      cancel: 'Soke',
      edit: 'Gyara',
      delete: 'Share',
      print: 'Buga',
      export: 'Fito da',
      viewDetails: 'Duba Cikakkun Bayanai',
      
      // Status
      lastVisit: 'Ziyarar Karshe',
      nextAppointment: 'Aloka na Gaba',
      chronicCondition: 'Cuta Mai Tsawo',
      hasAllergies: 'Yana da Allergy',
      upToDate: 'Ya kammalaka',
      needsFollowUp: 'Yana bukatar bibiya',
      
      // Measurements
      celsius: '°C',
      mmHg: 'mmHg',
      bpm: 'bugun a minti',
      kg: 'kg',
      cm: 'cm',
      
      // Family relationships
      relationships: {
        father: 'Uba',
        mother: 'Uwa',
        brother: 'Ɗan\'uwa namiji',
        sister: 'Yar\'uwa',
        son: 'Ɗa',
        daughter: 'Diya',
        grandfather: 'Kaka',
        grandmother: 'Kaka mata',
        uncle: 'Kawu',
        aunt: 'Goggo'
      }
    },
    french: {
      medicalRecords: 'Dossiers Médicaux',
      searchPatients: 'Rechercher Patients',
      searchPlaceholder: 'Entrez nom du patient ou numéro...',
      filterBy: 'Filtrer par',
      sortBy: 'Trier par',
      viewMode: 'Mode d\'affichage',
      allRecords: 'Tous les dossiers',
      recentVisits: 'Visites récentes',
      chronicConditions: 'Conditions chroniques',
      allergies: 'Allergies',
      pendingFollowUp: 'Suivi en attente',
      byName: 'Par nom',
      byDate: 'Par date',
      byLastVisit: 'Par dernière visite',
      listView: 'Liste',
      cardsView: 'Cartes',
      summaryView: 'Résumé',
      
      // Patient Information
      patientInfo: 'Informations Patient',
      personalDetails: 'Détails Personnels',
      medicalHistory: 'Antécédents Médicaux',
      visitHistory: 'Historique des Visites',
      vaccinations: 'Vaccinations',
      familyHistory: 'Antécédents Familiaux',
      
      // Visit Details
      addNewVisit: 'Ajouter Nouvelle Visite',
      visitDate: 'Date de visite',
      doctorName: 'Nom du médecin',
      chiefComplaint: 'Motif principal',
      symptoms: 'Symptômes',
      addSymptom: 'Ajouter symptôme',
      vitalSigns: 'Signes vitaux',
      temperature: 'Température',
      bloodPressure: 'Tension artérielle',
      heartRate: 'Fréquence cardiaque',
      weight: 'Poids',
      height: 'Taille',
      diagnosis: 'Diagnostic',
      treatment: 'Traitement',
      medications: 'Médicaments',
      addMedication: 'Ajouter médicament',
      followUpDate: 'Date de suivi',
      notes: 'Notes',
      visitType: 'Type de visite',
      
      // Visit Types
      visitTypes: {
        consultation: 'Consultation',
        'follow-up': 'Suivi',
        emergency: 'Urgence',
        preventive: 'Préventif'
      },
      
      // Medications
      medicationName: 'Nom du médicament',
      dosage: 'Dosage',
      frequency: 'Fréquence',
      duration: 'Durée',
      instructions: 'Instructions',
      
      // Actions
      save: 'Enregistrer',
      cancel: 'Annuler',
      edit: 'Modifier',
      delete: 'Supprimer',
      print: 'Imprimer',
      export: 'Exporter',
      viewDetails: 'Voir détails',
      
      // Status
      lastVisit: 'Dernière visite',
      nextAppointment: 'Prochain RDV',
      chronicCondition: 'Condition chronique',
      hasAllergies: 'A des allergies',
      upToDate: 'À jour',
      needsFollowUp: 'Nécessite suivi',
      
      // Measurements
      celsius: '°C',
      mmHg: 'mmHg',
      bpm: 'bpm',
      kg: 'kg',
      cm: 'cm',
      
      // Family relationships
      relationships: {
        father: 'Père',
        mother: 'Mère',
        brother: 'Frère',
        sister: 'Sœur',
        son: 'Fils',
        daughter: 'Fille',
        grandfather: 'Grand-père',
        grandmother: 'Grand-mère',
        uncle: 'Oncle',
        aunt: 'Tante'
      }
    }
  };

  const messages = t[currentLanguage];

  // Mock medical records data
  useEffect(() => {
    const mockRecords: MedicalRecord[] = [
      {
        id: '1',
        patientId: 'PAT001',
        patientName: 'Aisha Mamman',
        dateOfBirth: '1985-03-15',
        gender: 'female',
        phoneNumber: '+227 90 12 34 56',
        bloodType: 'O+',
        allergies: ['Penicillin', 'Peanuts'],
        chronicConditions: ['Hypertension'],
        emergencyContact: {
          name: 'Ibrahim Mamman',
          phone: '+227 90 12 34 57',
          relationship: 'husband'
        },
        visits: [
          {
            id: 'V001',
            date: '2025-08-20',
            doctorName: 'Dr. Fatima Abdou',
            chiefComplaint: 'Maux de tête persistants',
            symptoms: ['Céphalées', 'Fatigue', 'Vision floue'],
            vitalSigns: {
              temperature: 37.2,
              bloodPressure: '140/90',
              heartRate: 78,
              weight: 65,
              height: 165
            },
            diagnosis: 'Hypertension artérielle',
            treatment: 'Traitement antihypertenseur, régime pauvre en sel',
            medications: [
              {
                name: 'Amlodipine',
                dosage: '5mg',
                frequency: '1 fois par jour',
                duration: '30 jours',
                instructions: 'Prendre le matin avec un verre d\'eau',
                prescribedDate: '2025-08-20'
              }
            ],
            followUpDate: '2025-09-20',
            notes: 'Contrôler la tension dans 2 semaines',
            visitType: 'consultation'
          }
        ],
        vaccinations: [
          {
            vaccine: 'COVID-19',
            date: '2025-06-15',
            nextDue: '2026-06-15',
            batchNumber: 'CV001',
            administeredBy: 'Nurse Marie',
            reactions: 'Aucune'
          }
        ],
        familyHistory: [
          {
            relationship: 'mother',
            conditions: ['Diabète type 2', 'Hypertension'],
            ageAtDiagnosis: 55
          }
        ],
        preferredLanguage: 'french',
        lastUpdated: '2025-08-20T10:30:00Z',
        createdBy: 'Dr. Fatima Abdou'
      },
      {
        id: '2',
        patientId: 'PAT002',
        patientName: 'Ibrahim Souley',
        dateOfBirth: '2018-11-08',
        gender: 'male',
        phoneNumber: '+227 93 45 67 89',
        bloodType: 'A+',
        allergies: [],
        chronicConditions: [],
        emergencyContact: {
          name: 'Fatima Souley',
          phone: '+227 93 45 67 90',
          relationship: 'mother'
        },
        visits: [
          {
            id: 'V002',
            date: '2025-08-18',
            doctorName: 'Dr. Ibrahim Souley',
            chiefComplaint: 'Vaccination de routine',
            symptoms: [],
            vitalSigns: {
              temperature: 36.8,
              weight: 22,
              height: 110
            },
            diagnosis: 'Enfant en bonne santé',
            treatment: 'Vaccination selon calendrier vaccinal',
            medications: [],
            notes: 'Développement normal pour son âge',
            visitType: 'preventive'
          }
        ],
        vaccinations: [
          {
            vaccine: 'DTC + Polio',
            date: '2025-08-18',
            nextDue: '2026-08-18',
            batchNumber: 'DTC123',
            administeredBy: 'Dr. Ibrahim Souley'
          }
        ],
        familyHistory: [],
        preferredLanguage: 'hausa',
        lastUpdated: '2025-08-18T14:15:00Z',
        createdBy: 'Dr. Ibrahim Souley'
      }
    ];

    setMedicalRecords(mockRecords);
  }, []);

  // Filter and sort records
  const filteredRecords = medicalRecords
    .filter(record => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return record.patientName.toLowerCase().includes(query) ||
               record.phoneNumber.includes(query) ||
               record.patientId.toLowerCase().includes(query);
      }
      return true;
    })
    .filter(record => {
      // Category filter
      switch (filterBy) {
        case 'recent':
          const lastVisit = record.visits[record.visits.length - 1];
          if (lastVisit) {
            const lastVisitDate = new Date(lastVisit.date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return lastVisitDate > weekAgo;
          }
          return false;
        case 'chronic':
          return record.chronicConditions.length > 0;
        case 'allergies':
          return record.allergies.length > 0;
        case 'pending':
          return record.visits.some(visit => visit.followUpDate && new Date(visit.followUpDate) <= new Date());
        default:
          return true;
      }
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.patientName.localeCompare(b.patientName);
        case 'date':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        case 'lastVisit':
          const aLastVisit = a.visits[a.visits.length - 1];
          const bLastVisit = b.visits[b.visits.length - 1];
          if (!aLastVisit && !bLastVisit) return 0;
          if (!aLastVisit) return 1;
          if (!bLastVisit) return -1;
          return new Date(bLastVisit.date).getTime() - new Date(aLastVisit.date).getTime();
        default:
          return 0;
      }
    });

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR');
  };

  const calculateAge = (dateOfBirth: string): number => {
    const birth = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const addSymptom = (symptom: string) => {
    if (symptom.trim()) {
      setNewVisit(prev => ({
        ...prev,
        symptoms: [...(prev.symptoms || []), symptom.trim()]
      }));
    }
  };

  const addMedication = (medication: Medication) => {
    setNewVisit(prev => ({
      ...prev,
      medications: [...(prev.medications || []), medication]
    }));
  };

  const saveNewVisit = () => {
    if (selectedRecord && newVisit.date && newVisit.doctorName && newVisit.chiefComplaint) {
      const visit: MedicalVisit = {
        id: `V${Date.now()}`,
        date: newVisit.date!,
        doctorName: newVisit.doctorName!,
        chiefComplaint: newVisit.chiefComplaint!,
        symptoms: newVisit.symptoms || [],
        vitalSigns: newVisit.vitalSigns || {},
        diagnosis: newVisit.diagnosis || '',
        treatment: newVisit.treatment || '',
        medications: newVisit.medications || [],
        followUpDate: newVisit.followUpDate,
        notes: newVisit.notes || '',
        visitType: newVisit.visitType || 'consultation'
      };

      const updatedRecord = {
        ...selectedRecord,
        visits: [...selectedRecord.visits, visit],
        lastUpdated: new Date().toISOString()
      };

      setMedicalRecords(prev => prev.map(record => 
        record.id === selectedRecord.id ? updatedRecord : record
      ));
      setSelectedRecord(updatedRecord);
      setIsAddingVisit(false);
      setNewVisit({ symptoms: [], medications: [] });
    }
  };

  return (
    <div className="medical-records-interface bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{messages.medicalRecords}</h2>
        
        {/* Search and Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.searchPatients}</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={messages.searchPlaceholder}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.filterBy}</label>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as any)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">{messages.allRecords}</option>
              <option value="recent">{messages.recentVisits}</option>
              <option value="chronic">{messages.chronicConditions}</option>
              <option value="allergies">{messages.allergies}</option>
              <option value="pending">{messages.pendingFollowUp}</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.sortBy}</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="name">{messages.byName}</option>
              <option value="date">{messages.byDate}</option>
              <option value="lastVisit">{messages.byLastVisit}</option>
            </select>
          </div>

          {/* View Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{messages.viewMode}</label>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="cards">{messages.cardsView}</option>
              <option value="list">{messages.listView}</option>
              <option value="summary">{messages.summaryView}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Records Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Records List/Cards */}
        <div className="lg:col-span-1 space-y-4 max-h-[600px] overflow-y-auto">
          {filteredRecords.map(record => (
            <div
              key={record.id}
              onClick={() => setSelectedRecord(record)}
              className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                selectedRecord?.id === record.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-800">{record.patientName}</h3>
                  <p className="text-sm text-gray-600">
                    {calculateAge(record.dateOfBirth)} {currentLanguage === 'hausa' ? 'shekara' : 'ans'} • {record.gender === 'male' ? (currentLanguage === 'hausa' ? 'Namiji' : 'Homme') : (currentLanguage === 'hausa' ? 'Mace' : 'Femme')}
                  </p>
                  <p className="text-sm text-gray-500">{record.patientId}</p>
                </div>
                
                <div className="flex flex-col items-end space-y-1">
                  {record.chronicConditions.length > 0 && (
                    <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                      {messages.chronicCondition}
                    </span>
                  )}
                  {record.allergies.length > 0 && (
                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                      {messages.hasAllergies}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <p>
                  <strong>{messages.lastVisit}:</strong> 
                  {record.visits.length > 0 
                    ? formatDate(record.visits[record.visits.length - 1].date)
                    : (currentLanguage === 'hausa' ? 'Babu ziyara' : 'Aucune visite')
                  }
                </p>
                <p className="mt-1">📞 {record.phoneNumber}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Record Details */}
        <div className="lg:col-span-2">
          {selectedRecord ? (
            <div className="space-y-6">
              {/* Patient Header */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold text-blue-800">{selectedRecord.patientName}</h2>
                    <p className="text-blue-600">
                      {calculateAge(selectedRecord.dateOfBirth)} {currentLanguage === 'hausa' ? 'shekara' : 'ans'} • 
                      {selectedRecord.bloodType ? ` ${selectedRecord.bloodType} • ` : ' '}
                      {selectedRecord.patientId}
                    </p>
                    <p className="text-blue-600 mt-1">📞 {selectedRecord.phoneNumber}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    {userRole === 'doctor' && (
                      <button
                        onClick={() => setIsAddingVisit(true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
                      >
                        {messages.addNewVisit}
                      </button>
                    )}
                    <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm">
                      {messages.print}
                    </button>
                  </div>
                </div>
              </div>

              {/* Medical Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Allergies */}
                {selectedRecord.allergies.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="font-semibold text-red-800 mb-2 flex items-center">
                      <span className="mr-2">⚠️</span>
                      {messages.allergies}
                    </h3>
                    <ul className="space-y-1">
                      {selectedRecord.allergies.map((allergy, index) => (
                        <li key={index} className="text-red-700 text-sm">{allergy}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Chronic Conditions */}
                {selectedRecord.chronicConditions.length > 0 && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <h3 className="font-semibold text-orange-800 mb-2 flex items-center">
                      <span className="mr-2">🔄</span>
                      {messages.chronicConditions}
                    </h3>
                    <ul className="space-y-1">
                      {selectedRecord.chronicConditions.map((condition, index) => (
                        <li key={index} className="text-orange-700 text-sm">{condition}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Emergency Contact */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-2 flex items-center">
                    <span className="mr-2">🚨</span>
                    {currentLanguage === 'hausa' ? 'Lambar Gaggawa' : 'Contact d\'urgence'}
                  </h3>
                  <div className="text-green-700 text-sm">
                    <p className="font-medium">{selectedRecord.emergencyContact.name}</p>
                    <p>{selectedRecord.emergencyContact.phone}</p>
                    <p className="text-green-600">
                      ({messages.relationships[selectedRecord.emergencyContact.relationship as keyof typeof messages.relationships]})
                    </p>
                  </div>
                </div>
              </div>

              {/* Visit History */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.visitHistory}</h3>
                
                <div className="space-y-4">
                  {selectedRecord.visits.map(visit => (
                    <div key={visit.id} className="bg-white rounded-lg border p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium text-gray-800">{formatDate(visit.date)}</h4>
                          <p className="text-sm text-gray-600">{visit.doctorName}</p>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                            visit.visitType === 'emergency' ? 'bg-red-100 text-red-800' :
                            visit.visitType === 'follow-up' ? 'bg-blue-100 text-blue-800' :
                            visit.visitType === 'preventive' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {messages.visitTypes[visit.visitType]}
                          </span>
                        </div>
                        
                        {visit.followUpDate && new Date(visit.followUpDate) <= new Date() && (
                          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                            {messages.needsFollowUp}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm"><strong>{messages.chiefComplaint}:</strong> {visit.chiefComplaint}</p>
                          {visit.symptoms.length > 0 && (
                            <div className="mt-2">
                              <strong className="text-sm">{messages.symptoms}:</strong>
                              <ul className="text-sm text-gray-600 ml-4 list-disc">
                                {visit.symptoms.map((symptom, index) => (
                                  <li key={index}>{symptom}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div>
                          {visit.diagnosis && (
                            <p className="text-sm"><strong>{messages.diagnosis}:</strong> {visit.diagnosis}</p>
                          )}
                          {visit.treatment && (
                            <p className="text-sm mt-1"><strong>{messages.treatment}:</strong> {visit.treatment}</p>
                          )}
                        </div>
                      </div>

                      {/* Vital Signs */}
                      {Object.keys(visit.vitalSigns).length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <strong className="text-sm">{messages.vitalSigns}:</strong>
                          <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                            {visit.vitalSigns.temperature && (
                              <span>🌡️ {visit.vitalSigns.temperature}{messages.celsius}</span>
                            )}
                            {visit.vitalSigns.bloodPressure && (
                              <span>💓 {visit.vitalSigns.bloodPressure} {messages.mmHg}</span>
                            )}
                            {visit.vitalSigns.heartRate && (
                              <span>💗 {visit.vitalSigns.heartRate} {messages.bpm}</span>
                            )}
                            {visit.vitalSigns.weight && (
                              <span>⚖️ {visit.vitalSigns.weight} {messages.kg}</span>
                            )}
                            {visit.vitalSigns.height && (
                              <span>📏 {visit.vitalSigns.height} {messages.cm}</span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Medications */}
                      {visit.medications.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <strong className="text-sm">{messages.medications}:</strong>
                          <div className="mt-1 space-y-1">
                            {visit.medications.map((medication, index) => (
                              <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                                <strong>{medication.name}</strong> - {medication.dosage}, {medication.frequency}
                                <br />
                                <span className="text-xs">{medication.instructions}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {visit.notes && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <strong className="text-sm">{messages.notes}:</strong>
                          <p className="text-sm text-gray-600 mt-1">{visit.notes}</p>
                        </div>
                      )}

                      {visit.followUpDate && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <strong className="text-sm">{messages.followUpDate}:</strong>
                          <span className="text-sm text-gray-600 ml-2">{formatDate(visit.followUpDate)}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Vaccinations */}
              {selectedRecord.vaccinations.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.vaccinations}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRecord.vaccinations.map((vaccination, index) => (
                      <div key={index} className="bg-white rounded-lg border p-3">
                        <h4 className="font-medium text-gray-800">{vaccination.vaccine}</h4>
                        <p className="text-sm text-gray-600">
                          {currentLanguage === 'hausa' ? 'Rana:' : 'Date:'} {formatDate(vaccination.date)}
                        </p>
                        {vaccination.nextDue && (
                          <p className="text-sm text-gray-600">
                            {currentLanguage === 'hausa' ? 'Na gaba:' : 'Prochain:'} {formatDate(vaccination.nextDue)}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          {currentLanguage === 'hausa' ? 'Ya yi:' : 'Administré par:'} {vaccination.administeredBy}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-lg">
                {currentLanguage === 'hausa' 
                  ? 'Zaɓi majiyyaci don ganin bayanan likitancinsa' 
                  : 'Sélectionnez un patient pour voir son dossier médical'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Visit Modal */}
      {isAddingVisit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">{messages.addNewVisit}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.visitDate}</label>
                  <input
                    type="date"
                    value={newVisit.date || ''}
                    onChange={(e) => setNewVisit(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.doctorName}</label>
                  <input
                    type="text"
                    value={newVisit.doctorName || ''}
                    onChange={(e) => setNewVisit(prev => ({ ...prev, doctorName: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.chiefComplaint}</label>
                  <textarea
                    value={newVisit.chiefComplaint || ''}
                    onChange={(e) => setNewVisit(prev => ({ ...prev, chiefComplaint: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.diagnosis}</label>
                  <textarea
                    value={newVisit.diagnosis || ''}
                    onChange={(e) => setNewVisit(prev => ({ ...prev, diagnosis: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{messages.treatment}</label>
                  <textarea
                    value={newVisit.treatment || ''}
                    onChange={(e) => setNewVisit(prev => ({ ...prev, treatment: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={saveNewVisit}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                >
                  {messages.save}
                </button>
                <button
                  onClick={() => setIsAddingVisit(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
                >
                  {messages.cancel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecordsInterface;