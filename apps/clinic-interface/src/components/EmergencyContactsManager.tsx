import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Edit2, Trash2, Phone, MapPin, Clock, Users, Save, X, Search, Filter, Download, Upload } from 'lucide-react';

interface EmergencyContact {
  id: string;
  name: string;
  nameHausa?: string;
  relationship: string;
  relationshipHausa?: string;
  phoneNumber: string;
  alternatePhone?: string;
  address: string;
  addressHausa?: string;
  priority: 'primary' | 'secondary' | 'tertiary';
  availability: string;
  availabilityHausa?: string;
  notes?: string;
  notesHausa?: string;
  lastContacted?: Date;
  responseTime?: number;
  patientId: string;
  patientName: string;
  createdAt: Date;
  updatedAt: Date;
  isVerified: boolean;
  canReceiveSMS: boolean;
  preferredLanguage: 'hausa' | 'french';
}

interface EmergencyScenario {
  id: string;
  type: 'medical' | 'family' | 'transport' | 'payment' | 'cultural';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  titleHausa?: string;
  description: string;
  descriptionHausa?: string;
  contactOrder: string[];
  culturalConsiderations?: string;
  culturalConsiderationsHausa?: string;
}

interface ContactLog {
  id: string;
  contactId: string;
  contactedAt: Date;
  method: 'phone' | 'sms' | 'in-person';
  purpose: string;
  purposeHausa?: string;
  outcome: 'reached' | 'unreachable' | 'busy' | 'callback-requested';
  responseTime?: number;
  notes?: string;
  notesHausa?: string;
  contactedBy: string;
}

interface EmergencyContactsManagerProps {
  language: 'hausa' | 'french';
  userRole: 'doctor' | 'nurse' | 'receptionist' | 'admin';
}

const EmergencyContactsManager: React.FC<EmergencyContactsManagerProps> = ({ language, userRole }) => {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [scenarios, setScenarios] = useState<EmergencyScenario[]>([]);
  const [contactLogs, setContactLogs] = useState<ContactLog[]>([]);
  const [activeTab, setActiveTab] = useState<'contacts' | 'scenarios' | 'logs' | 'bulk-actions'>('contacts');
  const [selectedContact, setSelectedContact] = useState<EmergencyContact | null>(null);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterVerified, setFilterVerified] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'priority' | 'lastContacted' | 'responseTime'>('name');
  const [isLoading, setIsLoading] = useState(true);

  const translations = {
    hausa: {
      title: "Gudanar da Lambobin Gaggawa",
      contacts: "Lambobin Gaggawa",
      scenarios: "Yanayin Gaggawa",
      logs: "Tarihin Tuntuɓar",
      bulkActions: "Ayyukan Yawa",
      addContact: "Ƙara Lambar Gaggawa",
      editContact: "Gyara Lambar Gaggawa",
      deleteContact: "Share Lambar Gaggawa",
      searchPlaceholder: "Nemo lambar gaggawa...",
      allPriorities: "Dukan Fifikon",
      primary: "Na Farko",
      secondary: "Na Biyu",
      tertiary: "Na Uku",
      verified: "An Tabbatar",
      unverified: "Ba a Tabbatar ba",
      allVerification: "Duka",
      name: "Suna",
      relationship: "Dangantaka",
      phone: "Wayar Tarho",
      priority: "Fifiko",
      availability: "Samun Dama",
      lastContacted: "Karshen Tuntuɓa",
      responseTime: "Lokacin Amsa",
      notes: "Bayanai",
      save: "Ajiye",
      cancel: "Soke",
      edit: "Gyara",
      delete: "Share",
      contact: "Tuntuɓa",
      verify: "Tabbatar",
      sendSMS: "Aika SMS",
      export: "Fitar",
      import: "Shigo",
      medical: "Likitanci",
      family: "Iyali",
      transport: "Sufuri",
      payment: "Biyan Kuɗi",
      cultural: "Al'ada",
      reached: "An Same",
      unreachable: "Ba a Iya Samewa ba",
      busy: "Shagaltuwa",
      callbackRequested: "An Nemi Kira",
      father: "Uba",
      mother: "Uwa",
      spouse: "Aure",
      sibling: "Ɗan'uwa",
      child: "Ɗa",
      relative: "Dangi",
      friend: "Aboki",
      neighbor: "Makwabci",
      emergency: "Gaggawa",
      backup: "Madadin"
    },
    french: {
      title: "Gestionnaire des Contacts d'Urgence",
      contacts: "Contacts d'Urgence",
      scenarios: "Scénarios d'Urgence",
      logs: "Historique des Contacts",
      bulkActions: "Actions en Lot",
      addContact: "Ajouter Contact d'Urgence",
      editContact: "Modifier Contact d'Urgence",
      deleteContact: "Supprimer Contact d'Urgence",
      searchPlaceholder: "Rechercher contact d'urgence...",
      allPriorities: "Toutes les Priorités",
      primary: "Primaire",
      secondary: "Secondaire",
      tertiary: "Tertiaire",
      verified: "Vérifié",
      unverified: "Non Vérifié",
      allVerification: "Tous",
      name: "Nom",
      relationship: "Relation",
      phone: "Téléphone",
      priority: "Priorité",
      availability: "Disponibilité",
      lastContacted: "Dernier Contact",
      responseTime: "Temps de Réponse",
      notes: "Notes",
      save: "Enregistrer",
      cancel: "Annuler",
      edit: "Modifier",
      delete: "Supprimer",
      contact: "Contacter",
      verify: "Vérifier",
      sendSMS: "Envoyer SMS",
      export: "Exporter",
      import: "Importer",
      medical: "Médical",
      family: "Familial",
      transport: "Transport",
      payment: "Paiement",
      cultural: "Culturel",
      reached: "Contacté",
      unreachable: "Injoignable",
      busy: "Occupé",
      callbackRequested: "Rappel Demandé",
      father: "Père",
      mother: "Mère",
      spouse: "Conjoint(e)",
      sibling: "Frère/Sœur",
      child: "Enfant",
      relative: "Parent",
      friend: "Ami(e)",
      neighbor: "Voisin(e)",
      emergency: "Urgence",
      backup: "Sauvegarde"
    }
  };

  const t = translations[language];

  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    const mockContacts: EmergencyContact[] = [
      {
        id: 'ec1',
        name: 'Fatima Abdoul',
        nameHausa: 'Fatima Abdoul',
        relationship: 'Épouse',
        relationshipHausa: 'Mata',
        phoneNumber: '+227 96 12 34 56',
        alternatePhone: '+227 92 65 43 21',
        address: 'Quartier Plateau, Niamey',
        addressHausa: 'Unguwar Plateau, Niamey',
        priority: 'primary',
        availability: '24h/24 sauf pendant les prières',
        availabilityHausa: 'Kullum sai lokacin sallah',
        notes: 'Parle couramment hausa et français. Préfère être contactée par téléphone.',
        notesHausa: 'Tana jin Hausa da Faransanci sosai. Tana son a kira ta da wayar tarho.',
        lastContacted: new Date('2024-01-15T10:30:00'),
        responseTime: 180,
        patientId: 'p1',
        patientName: 'Ibrahim Moussa',
        createdAt: new Date('2024-01-01T08:00:00'),
        updatedAt: new Date('2024-01-15T10:30:00'),
        isVerified: true,
        canReceiveSMS: true,
        preferredLanguage: 'french'
      },
      {
        id: 'ec2',
        name: 'Amadou Sani',
        nameHausa: 'Amadou Sani',
        relationship: 'Frère',
        relationshipHausa: 'Ɗan\'uwa',
        phoneNumber: '+227 94 78 90 12',
        address: 'Quartier Gamkalé, Niamey',
        addressHausa: 'Unguwar Gamkalé, Niamey',
        priority: 'secondary',
        availability: 'Lundi-Vendredi 8h-17h',
        availabilityHausa: 'Litinin-Jumma\'a 8h-17h',
        notes: 'Travaille au marché central. Difficile à joindre pendant les heures de travail.',
        notesHausa: 'Yana aiki a kasuwar tsakiya. Da wuya a same shi lokacin aiki.',
        patientId: 'p1',
        patientName: 'Ibrahim Moussa',
        createdAt: new Date('2024-01-01T08:00:00'),
        updatedAt: new Date('2024-01-10T14:20:00'),
        isVerified: true,
        canReceiveSMS: false,
        preferredLanguage: 'hausa'
      },
      {
        id: 'ec3',
        name: 'Dr. Aisha Garba',
        nameHausa: 'Dokitiya Aisha Garba',
        relationship: 'Médecin de famille',
        relationshipHausa: 'Likitan iyali',
        phoneNumber: '+227 96 55 44 33',
        alternatePhone: '+227 20 73 45 67',
        address: 'Hôpital National de Niamey',
        addressHausa: 'Asibitin Ƙasa na Niamey',
        priority: 'primary',
        availability: 'Urgences 24h/24, consultations Lu-Ve 8h-16h',
        availabilityHausa: 'Gaggawa kullum, leken asiri Lit-Jum 8h-16h',
        notes: 'Contact médical principal. Connaît bien l\'historique médical du patient.',
        notesHausa: 'Babban likita mai tuntuɓa. Ya san tarihin lafiyar majiyyaci sosai.',
        lastContacted: new Date('2024-01-20T16:45:00'),
        responseTime: 300,
        patientId: 'p1',
        patientName: 'Ibrahim Moussa',
        createdAt: new Date('2024-01-01T08:00:00'),
        updatedAt: new Date('2024-01-20T16:45:00'),
        isVerified: true,
        canReceiveSMS: true,
        preferredLanguage: 'french'
      }
    ];

    const mockScenarios: EmergencyScenario[] = [
      {
        id: 'es1',
        type: 'medical',
        severity: 'critical',
        title: 'Urgence médicale critique',
        titleHausa: 'Gaggawar lafiya mai tsanani',
        description: 'Patient inconscient ou en détresse respiratoire',
        descriptionHausa: 'Majiyyaci bai sani ba ko yana fama da numfashi',
        contactOrder: ['ec3', 'ec1', 'ec2'],
        culturalConsiderations: 'Respecter les pratiques religieuses si possible',
        culturalConsiderationsHausa: 'Mutunta ayyukan addini idan zai yiwu'
      },
      {
        id: 'es2',
        type: 'family',
        severity: 'high',
        title: 'Urgence familiale',
        titleHausa: 'Gaggawar iyali',
        description: 'Décision médicale importante requise',
        descriptionHausa: 'Ana bukatar yanke shawara mai muhimmanci na likitanci',
        contactOrder: ['ec1', 'ec2', 'ec3'],
        culturalConsiderations: 'Consulter le chef de famille selon les traditions',
        culturalConsiderationsHausa: 'Tuntuɓar shugaban iyali bisa ga al\'adu'
      }
    ];

    const mockLogs: ContactLog[] = [
      {
        id: 'cl1',
        contactId: 'ec1',
        contactedAt: new Date('2024-01-15T10:30:00'),
        method: 'phone',
        purpose: 'Confirmation de rendez-vous',
        purposeHausa: 'Tabbatar da alƙawari',
        outcome: 'reached',
        responseTime: 180,
        notes: 'Contact réussi, rendez-vous confirmé',
        notesHausa: 'An yi tuntuɓa da nasara, an tabbatar da alƙawari',
        contactedBy: 'Dr. Mamane'
      },
      {
        id: 'cl2',
        contactId: 'ec2',
        contactedAt: new Date('2024-01-10T14:20:00'),
        method: 'phone',
        purpose: 'Information sur état de santé',
        purposeHausa: 'Bayani kan yanayin lafiya',
        outcome: 'busy',
        notes: 'Ligne occupée, rappel prévu',
        notesHausa: 'Layin yana shagaltuwa, za a sake kira',
        contactedBy: 'Infirmière Zeinab'
      }
    ];

    setContacts(mockContacts);
    setScenarios(mockScenarios);
    setContactLogs(mockLogs);
    setIsLoading(false);
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.phoneNumber.includes(searchTerm) ||
                         contact.relationship.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPriority = filterPriority === 'all' || contact.priority === filterPriority;
    const matchesVerified = filterVerified === 'all' || 
                           (filterVerified === 'verified' && contact.isVerified) ||
                           (filterVerified === 'unverified' && !contact.isVerified);

    return matchesSearch && matchesPriority && matchesVerified;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'priority':
        const priorityOrder = { primary: 1, secondary: 2, tertiary: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      case 'lastContacted':
        return (b.lastContacted?.getTime() || 0) - (a.lastContacted?.getTime() || 0);
      case 'responseTime':
        return (a.responseTime || 999) - (b.responseTime || 999);
      default:
        return 0;
    }
  });

  const formatPhoneNumber = (phone: string): string => {
    if (phone.startsWith('+227')) {
      return phone.replace('+227', '+227 ').replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
    }
    return phone;
  };

  const getPriorityBadgeColor = (priority: string): string => {
    switch (priority) {
      case 'primary': return 'bg-red-100 text-red-800';
      case 'secondary': return 'bg-orange-100 text-orange-800';
      case 'tertiary': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderContactForm = () => {
    const contact = selectedContact || {
      id: '',
      name: '',
      nameHausa: '',
      relationship: '',
      relationshipHausa: '',
      phoneNumber: '',
      alternatePhone: '',
      address: '',
      addressHausa: '',
      priority: 'secondary' as const,
      availability: '',
      availabilityHausa: '',
      notes: '',
      notesHausa: '',
      patientId: '',
      patientName: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      isVerified: false,
      canReceiveSMS: true,
      preferredLanguage: 'french' as const
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedContact ? t.editContact : t.addContact}
          </h3>
          <button
            onClick={() => {
              setSelectedContact(null);
              setIsAddingContact(false);
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.name} (Français)
            </label>
            <input
              type="text"
              value={contact.name}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nom complet"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.name} (Hausa)
            </label>
            <input
              type="text"
              value={contact.nameHausa || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Cikakken suna"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.relationship} (Français)
            </label>
            <select
              value={contact.relationship}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t.relationship}...</option>
              <option value="Père">{t.father}</option>
              <option value="Mère">{t.mother}</option>
              <option value="Époux/Épouse">{t.spouse}</option>
              <option value="Frère/Sœur">{t.sibling}</option>
              <option value="Enfant">{t.child}</option>
              <option value="Parent">{t.relative}</option>
              <option value="Ami(e)">{t.friend}</option>
              <option value="Voisin(e)">{t.neighbor}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.priority}
            </label>
            <select
              value={contact.priority}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="primary">{t.primary}</option>
              <option value="secondary">{t.secondary}</option>
              <option value="tertiary">{t.tertiary}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.phone}
            </label>
            <input
              type="tel"
              value={contact.phoneNumber}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+227 96 12 34 56"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Téléphone alternatif
            </label>
            <input
              type="tel"
              value={contact.alternatePhone || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+227 92 65 43 21"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adresse (Français)
          </label>
          <textarea
            value={contact.address}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Quartier, ville..."
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t.availability} (Français)
          </label>
          <textarea
            value={contact.availability}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Horaires de disponibilité..."
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t.notes} (Français)
          </label>
          <textarea
            value={contact.notes || ''}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Notes et informations supplémentaires..."
          />
        </div>

        <div className="flex items-center space-x-4 mt-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={contact.isVerified}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">{t.verified}</span>
          </label>
          
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={contact.canReceiveSMS}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Peut recevoir SMS</span>
          </label>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={() => {
              setSelectedContact(null);
              setIsAddingContact(false);
            }}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={() => {
              setSelectedContact(null);
              setIsAddingContact(false);
            }}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
          >
            {t.save}
          </button>
        </div>
      </div>
    );
  };

  const renderContactsTab = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-lg">
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allPriorities}</option>
            <option value="primary">{t.primary}</option>
            <option value="secondary">{t.secondary}</option>
            <option value="tertiary">{t.tertiary}</option>
          </select>
          
          <select
            value={filterVerified}
            onChange={(e) => setFilterVerified(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allVerification}</option>
            <option value="verified">{t.verified}</option>
            <option value="unverified">{t.unverified}</option>
          </select>

          <button
            onClick={() => setIsAddingContact(true)}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {t.addContact}
          </button>
        </div>
      </div>

      {(isAddingContact || selectedContact) && renderContactForm()}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('name')}>
                  {t.name}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.relationship}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.phone}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('priority')}>
                  {t.priority}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('lastContacted')}>
                  {t.lastContacted}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('responseTime')}>
                  {t.responseTime}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {contact.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {contact.patientName}
                        </div>
                      </div>
                      {contact.isVerified && (
                        <div className="ml-2 flex-shrink-0">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {language === 'hausa' ? (contact.relationshipHausa || contact.relationship) : contact.relationship}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatPhoneNumber(contact.phoneNumber)}</div>
                    {contact.alternatePhone && (
                      <div className="text-sm text-gray-500">{formatPhoneNumber(contact.alternatePhone)}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityBadgeColor(contact.priority)}`}>
                      {t[contact.priority as keyof typeof t]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contact.lastContacted ? (
                      <div>
                        <div>{contact.lastContacted.toLocaleDateString()}</div>
                        <div className="text-xs">{contact.lastContacted.toLocaleTimeString()}</div>
                      </div>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contact.responseTime ? `${contact.responseTime}s` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setSelectedContact(contact)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Phone className="h-4 w-4" />
                      </button>
                      {contact.canReceiveSMS && (
                        <button className="text-purple-600 hover:text-purple-900">
                          <Phone className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderScenariosTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.scenarios}</h3>
        <button
          className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Ajouter Scénario
        </button>
      </div>

      <div className="grid gap-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-lg font-medium text-gray-900">
                  {language === 'hausa' ? (scenario.titleHausa || scenario.title) : scenario.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {language === 'hausa' ? (scenario.descriptionHausa || scenario.description) : scenario.description}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  scenario.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  scenario.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                  scenario.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {scenario.severity}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  scenario.type === 'medical' ? 'bg-blue-100 text-blue-800' :
                  scenario.type === 'family' ? 'bg-purple-100 text-purple-800' :
                  scenario.type === 'transport' ? 'bg-indigo-100 text-indigo-800' :
                  scenario.type === 'payment' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {t[scenario.type as keyof typeof t]}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Ordre de contact:</h5>
              <div className="space-y-2">
                {scenario.contactOrder.map((contactId, index) => {
                  const contact = contacts.find(c => c.id === contactId);
                  return contact ? (
                    <div key={contactId} className="flex items-center space-x-2">
                      <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium">
                        {index + 1}
                      </span>
                      <span className="text-sm text-gray-900">{contact.name}</span>
                      <span className="text-sm text-gray-500">({formatPhoneNumber(contact.phoneNumber)})</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getPriorityBadgeColor(contact.priority)}`}>
                        {t[contact.priority as keyof typeof t]}
                      </span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {scenario.culturalConsiderations && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <h6 className="text-sm font-medium text-yellow-800 mb-1">Considérations culturelles:</h6>
                <p className="text-sm text-yellow-700">
                  {language === 'hausa' ? 
                    (scenario.culturalConsiderationsHausa || scenario.culturalConsiderations) : 
                    scenario.culturalConsiderations
                  }
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-2">
              <button className="px-3 py-1.5 text-blue-600 hover:text-blue-800 border border-blue-600 hover:border-blue-800 rounded-md transition-colors">
                <Edit2 className="h-4 w-4 inline mr-1" />
                Modifier
              </button>
              <button className="px-3 py-1.5 text-green-600 hover:text-green-800 border border-green-600 hover:border-green-800 rounded-md transition-colors">
                Tester Scénario
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderLogsTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.logs}</h3>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors flex items-center gap-2">
            <Download className="h-4 w-4" />
            {t.export}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Heure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Méthode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Motif
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Résultat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Temps Réponse
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Par
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {contactLogs.map((log) => {
                const contact = contacts.find(c => c.id === log.contactId);
                return (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {contact?.name || 'Contact inconnu'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {contact?.phoneNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>{log.contactedAt.toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">{log.contactedAt.toLocaleTimeString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        log.method === 'phone' ? 'bg-blue-100 text-blue-800' :
                        log.method === 'sms' ? 'bg-green-100 text-green-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {log.method === 'phone' ? 'Téléphone' : 
                         log.method === 'sms' ? 'SMS' : 'En personne'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {language === 'hausa' ? (log.purposeHausa || log.purpose) : log.purpose}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        log.outcome === 'reached' ? 'bg-green-100 text-green-800' :
                        log.outcome === 'unreachable' ? 'bg-red-100 text-red-800' :
                        log.outcome === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {t[log.outcome as keyof typeof t]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.responseTime ? `${log.responseTime}s` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.contactedBy}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderBulkActionsTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.bulkActions}</h3>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Import/Export</h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Importer des contacts
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    Choisir fichier CSV
                  </button>
                  <p className="mt-2 text-sm text-gray-500">
                    Format: nom, téléphone, relation, priorité
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                <Download className="h-4 w-4" />
                Exporter CSV
              </button>
              <button className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                <Download className="h-4 w-4" />
                Exporter PDF
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Actions en lot</h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vérifier tous les contacts
              </label>
              <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                Lancer vérification automatique
              </button>
              <p className="mt-2 text-sm text-gray-500">
                Test de joignabilité par SMS/appel automatique
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message groupé d'urgence
              </label>
              <textarea
                rows={3}
                placeholder="Message à envoyer à tous les contacts primaires..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="mt-2 w-full bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors">
                Envoyer SMS groupé
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Statistiques rapides</h4>
          
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{contacts.length}</div>
              <div className="text-sm text-blue-600">Total contacts</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {contacts.filter(c => c.isVerified).length}
              </div>
              <div className="text-sm text-green-600">Vérifiés</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {contacts.filter(c => c.priority === 'primary').length}
              </div>
              <div className="text-sm text-red-600">Primaires</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {contacts.filter(c => c.canReceiveSMS).length}
              </div>
              <div className="text-sm text-purple-600">SMS activé</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Maintenance</h4>
          
          <div className="space-y-3">
            <button className="w-full text-left bg-gray-50 hover:bg-gray-100 px-4 py-3 rounded-md transition-colors">
              <div className="font-medium">Nettoyer contacts dupliqués</div>
              <div className="text-sm text-gray-500">Identifier et fusionner les doublons</div>
            </button>
            
            <button className="w-full text-left bg-gray-50 hover:bg-gray-100 px-4 py-3 rounded-md transition-colors">
              <div className="font-medium">Valider numéros de téléphone</div>
              <div className="text-sm text-gray-500">Vérifier format Niger (+227)</div>
            </button>
            
            <button className="w-full text-left bg-yellow-50 hover:bg-yellow-100 px-4 py-3 rounded-md transition-colors border border-yellow-200">
              <div className="font-medium text-yellow-800">Archiver contacts inactifs</div>
              <div className="text-sm text-yellow-600">Pas contactés depuis 6 mois</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des contacts d'urgence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-8 w-8 text-red-600" />
              <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
            </div>
            <div className="text-sm text-gray-500">
              {filteredContacts.length} contact{filteredContacts.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'contacts', label: t.contacts, icon: Users },
                { key: 'scenarios', label: t.scenarios, icon: AlertTriangle },
                { key: 'logs', label: t.logs, icon: Clock },
                { key: 'bulk-actions', label: t.bulkActions, icon: Filter }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6">
          {activeTab === 'contacts' && renderContactsTab()}
          {activeTab === 'scenarios' && renderScenariosTab()}
          {activeTab === 'logs' && renderLogsTab()}
          {activeTab === 'bulk-actions' && renderBulkActionsTab()}
        </div>
      </div>
    </div>
  );
};

export default EmergencyContactsManager;