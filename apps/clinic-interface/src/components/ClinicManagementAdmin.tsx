import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, MapPin, Phone, Clock, Users, Stethoscope, Building, Download, Upload, Calendar, Activity } from 'lucide-react';

// Niger regions and departments
const NIGER_REGIONS = {
  'Agadez': ['Agadez', 'Arlit', 'Bilma', 'Tchirozerine'],
  'Diffa': ['Diffa', 'Bosso', 'Gueskerou', 'Mainé-Soroa', 'N\'Gourti', 'N\'Guigmi'],
  'Dosso': ['Dosso', 'Boboye', 'Dogondoutchi', 'Falmey', 'Gaya', 'Loga'],
  'Maradi': ['Maradi', 'Aguie', 'Dakoro', 'Gazaoua', 'Guidan Roumdji', 'Madarounfa', 'Mayahi', 'Tessaoua'],
  'Niamey': ['Niamey I', 'Niamey II', 'Niamey III', 'Niamey IV', 'Niamey V'],
  'Tahoua': ['Tahoua', 'Abalak', 'Bagaroua', 'Bouza', 'Illéla', 'Keita', 'Madaoua', 'Malbaza', 'Tassara', 'Tchin-Tabaraden', 'Tillia'],
  'Tillabéri': ['Tillabéri', 'Abala', 'Ayerou', 'Balleyara', 'Banibangou', 'Bankilaré', 'Filingué', 'Gothèye', 'Kollo', 'Ouallam', 'Saï', 'Téra', 'Torodi'],
  'Zinder': ['Zinder', 'Belbédji', 'Damagaram Takaya', 'Dungass', 'Gouré', 'Magaria', 'Mirriah', 'Tanout']
};

// Clinic types
const CLINIC_TYPES = {
  'hospital': { nameFr: 'Hôpital', nameHa: 'Asibiti', color: 'red' },
  'health_center': { nameFr: 'Centre de Santé', nameHa: 'Cibiyar Kiwon Lafiya', color: 'blue' },
  'dispensary': { nameFr: 'Dispensaire', nameHa: 'Gidan Magani', color: 'green' },
  'maternity': { nameFr: 'Maternité', nameHa: 'Gidan Haihuwa', color: 'pink' },
  'clinic': { nameFr: 'Clinique Privée', nameHa: 'Asibitin Mai Zaman Kansa', color: 'purple' }
};

interface Clinic {
  id: string;
  name: string;
  nameHa: string;
  type: keyof typeof CLINIC_TYPES;
  region: string;
  department: string;
  address: string;
  addressHa: string;
  phone: string;
  email?: string;
  director: string;
  directorHa: string;
  license: string;
  capacity: number;
  bedCount: number;
  staffCount: number;
  specialties: string[];
  specialtiesHa: string[];
  operatingHours: {
    weekdays: { open: string; close: string };
    weekends: { open: string; close: string };
    is24h: boolean;
  };
  services: string[];
  servicesHa: string[];
  equipment: string[];
  equipmentHa: string[];
  isActive: boolean;
  hasEmergencyService: boolean;
  hasAmbulance: boolean;
  acceptsUSSD: boolean;
  acceptsMobileMoney: boolean;
  lastInspection: string;
  licenseExpiry: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface ClinicManagementAdminProps {
  currentLanguage: 'hausa' | 'french';
  userRole: string;
  onClinicUpdate?: (clinic: Clinic) => void;
}

const ClinicManagementAdmin: React.FC<ClinicManagementAdminProps> = ({
  currentLanguage,
  userRole,
  onClinicUpdate
}) => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [filteredClinics, setFilteredClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedType, setSelectedType] = useState<keyof typeof CLINIC_TYPES | ''>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Mock clinic data
  useEffect(() => {
    const mockClinics: Clinic[] = [
      {
        id: '1',
        name: 'Hôpital National Lamordé',
        nameHa: 'Asibiti Na Kasa Lamordé',
        type: 'hospital',
        region: 'Niamey',
        department: 'Niamey II',
        address: 'Lamordé, Niamey',
        addressHa: 'Lamordé, Niamey',
        phone: '+227 20 73 31 83',
        email: 'info@hnl.ne',
        director: 'Prof. Dr. Amadou Daouda',
        directorHa: 'Farfesa Dokta Amadou Daouda',
        license: 'HN-NIA-2023-001',
        capacity: 500,
        bedCount: 350,
        staffCount: 425,
        specialties: ['Chirurgie', 'Médecine Interne', 'Pédiatrie', 'Gynécologie', 'Cardiologie'],
        specialtiesHa: ['Tiyata', 'Magungunan Ciki', 'Kiwon Yara', 'Kiwon Mata', 'Kiwon Zuciya'],
        operatingHours: {
          weekdays: { open: '06:00', close: '22:00' },
          weekends: { open: '08:00', close: '20:00' },
          is24h: true
        },
        services: ['Urgences 24h/24', 'Chirurgie', 'Maternité', 'Laboratoire', 'Imagerie'],
        servicesHa: ['Gaggawa 24 sa\'o\'i', 'Tiyata', 'Gidan Haihuwa', 'Dakin Gwaji', 'Hoton Jiki'],
        equipment: ['Scanner', 'IRM', 'Échographie', 'Radiographie', 'Équipement chirurgical'],
        equipmentHa: ['Na\'urar Duba', 'Na\'urar IRM', 'Na\'urar Hoto', 'Na\'urar X-ray', 'Kayan Tiyata'],
        isActive: true,
        hasEmergencyService: true,
        hasAmbulance: true,
        acceptsUSSD: true,
        acceptsMobileMoney: true,
        lastInspection: '2024-01-15',
        licenseExpiry: '2024-12-31',
        coordinates: { latitude: 13.5115, longitude: 2.1256 },
        createdAt: '2020-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        name: 'Centre de Santé Intégré de Maradi',
        nameHa: 'Cibiyar Kiwon Lafiya Ta Maradi',
        type: 'health_center',
        region: 'Maradi',
        department: 'Maradi',
        address: 'Centre-ville, Maradi',
        addressHa: 'Tsakiyar Gari, Maradi',
        phone: '+227 20 41 01 23',
        email: 'csi@maradi-sante.ne',
        director: 'Dr. Hadjia Salamatou Ibrahim',
        directorHa: 'Dokta Hadjia Salamatou Ibrahim',
        license: 'CSI-MAR-2023-005',
        capacity: 80,
        bedCount: 45,
        staffCount: 65,
        specialties: ['Médecine Générale', 'Pédiatrie', 'Maternité', 'Vaccination'],
        specialtiesHa: ['Magungunan Gama-gari', 'Kiwon Yara', 'Gidan Haihuwa', 'Allura'],
        operatingHours: {
          weekdays: { open: '07:00', close: '17:00' },
          weekends: { open: '08:00', close: '12:00' },
          is24h: false
        },
        services: ['Consultation', 'Vaccination', 'Maternité', 'Soins infirmiers'],
        servicesHa: ['Dubawa', 'Allura', 'Gidan Haihuwa', 'Kiwon Jinya'],
        equipment: ['Échographie', 'Stérilisateur', 'Matériel de laboratoire basique'],
        equipmentHa: ['Na\'urar Hoto', 'Na\'urar Tsafta', 'Kayan Gwajin Asali'],
        isActive: true,
        hasEmergencyService: false,
        hasAmbulance: false,
        acceptsUSSD: true,
        acceptsMobileMoney: true,
        lastInspection: '2024-02-10',
        licenseExpiry: '2024-11-30',
        coordinates: { latitude: 13.5025, longitude: 7.1014 },
        createdAt: '2021-03-15T00:00:00Z',
        updatedAt: '2024-02-10T09:15:00Z'
      },
      {
        id: '3',
        name: 'Clinique Sahelienne',
        nameHa: 'Asibitin Sahel',
        type: 'clinic',
        region: 'Zinder',
        department: 'Zinder',
        address: 'Quartier Zengou, Zinder',
        addressHa: 'Unguwar Zengou, Zinder',
        phone: '+227 20 51 12 34',
        email: 'contact@clinique-sahelienne.ne',
        director: 'Dr. Moussa Abdoulaye',
        directorHa: 'Dokta Moussa Abdoulaye',
        license: 'CP-ZIN-2023-012',
        capacity: 30,
        bedCount: 20,
        staffCount: 25,
        specialties: ['Médecine Générale', 'Dermatologie', 'Ophtalmologie'],
        specialtiesHa: ['Magungunan Gama-gari', 'Kiwon Fata', 'Kiwon Ido'],
        operatingHours: {
          weekdays: { open: '08:00', close: '18:00' },
          weekends: { open: '09:00', close: '13:00' },
          is24h: false
        },
        services: ['Consultation spécialisée', 'Chirurgie mineure', 'Soins esthétiques'],
        servicesHa: ['Dubawar Gwaninta', 'Tiyata Karama', 'Kiwon Kyau'],
        equipment: ['Laser', 'Équipement ophtalmologique', 'Matériel chirurgical'],
        equipmentHa: ['Na\'urar Laser', 'Kayan Kiwon Ido', 'Kayan Tiyata'],
        isActive: true,
        hasEmergencyService: false,
        hasAmbulance: false,
        acceptsUSSD: false,
        acceptsMobileMoney: true,
        lastInspection: '2024-01-20',
        licenseExpiry: '2024-10-15',
        coordinates: { latitude: 13.8069, longitude: 8.9881 },
        createdAt: '2022-05-10T00:00:00Z',
        updatedAt: '2024-01-20T15:45:00Z'
      }
    ];
    setClinics(mockClinics);
    setFilteredClinics(mockClinics);
  }, []);

  // Filter clinics based on search and filters
  useEffect(() => {
    let filtered = clinics.filter(clinic => {
      const matchesSearch = 
        clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.nameHa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.director.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.license.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRegion = !selectedRegion || clinic.region === selectedRegion;
      const matchesDepartment = !selectedDepartment || clinic.department === selectedDepartment;
      const matchesType = !selectedType || clinic.type === selectedType;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && clinic.isActive) ||
        (statusFilter === 'inactive' && !clinic.isActive);

      return matchesSearch && matchesRegion && matchesDepartment && matchesType && matchesStatus;
    });

    setFilteredClinics(filtered);
  }, [searchTerm, selectedRegion, selectedDepartment, selectedType, statusFilter, clinics]);

  const handleAddClinic = () => {
    setSelectedClinic(null);
    setModalMode('add');
    setShowModal(true);
  };

  const handleEditClinic = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleViewClinic = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setModalMode('view');
    setShowModal(true);
  };

  const handleDeleteClinic = (clinic: Clinic) => {
    if (window.confirm(
      currentLanguage === 'hausa' 
        ? `Ka tabbata kana son share ${clinic.nameHa}?`
        : `Êtes-vous sûr de vouloir supprimer ${clinic.name}?`
    )) {
      setClinics(prev => prev.filter(c => c.id !== clinic.id));
    }
  };

  const handleSaveClinic = (clinicData: Partial<Clinic>) => {
    if (modalMode === 'add') {
      const newClinic: Clinic = {
        ...clinicData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Clinic;
      setClinics(prev => [...prev, newClinic]);
    } else if (modalMode === 'edit' && selectedClinic) {
      setClinics(prev => prev.map(c => 
        c.id === selectedClinic.id 
          ? { ...c, ...clinicData, updatedAt: new Date().toISOString() }
          : c
      ));
    }
    setShowModal(false);
  };

  const ClinicModal = () => {
    const [formData, setFormData] = useState<Partial<Clinic>>(
      selectedClinic || {
        name: '',
        nameHa: '',
        type: 'health_center',
        region: '',
        department: '',
        address: '',
        addressHa: '',
        phone: '',
        email: '',
        director: '',
        directorHa: '',
        license: '',
        capacity: 0,
        bedCount: 0,
        staffCount: 0,
        specialties: [],
        specialtiesHa: [],
        operatingHours: {
          weekdays: { open: '08:00', close: '17:00' },
          weekends: { open: '08:00', close: '12:00' },
          is24h: false
        },
        services: [],
        servicesHa: [],
        equipment: [],
        equipmentHa: [],
        isActive: true,
        hasEmergencyService: false,
        hasAmbulance: false,
        acceptsUSSD: true,
        acceptsMobileMoney: true,
        lastInspection: '',
        licenseExpiry: ''
      }
    );

    const availableDepartments = formData.region ? NIGER_REGIONS[formData.region as keyof typeof NIGER_REGIONS] || [] : [];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {modalMode === 'add' && (currentLanguage === 'hausa' ? 'Ƙara Cibiyar Kiwon Lafiya' : 'Ajouter Clinique')}
              {modalMode === 'edit' && (currentLanguage === 'hausa' ? 'Gyara Cibiyar Kiwon Lafiya' : 'Modifier Clinique')}
              {modalMode === 'view' && (currentLanguage === 'hausa' ? 'Duba Cibiyar Kiwon Lafiya' : 'Voir Clinique')}
            </h3>
          </div>

          <div className="p-6 space-y-8">
            {/* Basic Information */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                {currentLanguage === 'hausa' ? 'Bayanan Asali' : 'Informations de Base'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Sunan Cibiya (Faransanci)' : 'Nom (Français)'}
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Sunan Cibiya (Hausa)' : 'Nom (Hausa)'}
                  </label>
                  <input
                    type="text"
                    value={formData.nameHa || ''}
                    onChange={(e) => setFormData({...formData, nameHa: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Nau\'in Cibiya' : 'Type de Clinique'}
                  </label>
                  <select
                    value={formData.type || ''}
                    onChange={(e) => setFormData({...formData, type: e.target.value as keyof typeof CLINIC_TYPES})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Object.entries(CLINIC_TYPES).map(([key, type]) => (
                      <option key={key} value={key}>
                        {currentLanguage === 'hausa' ? type.nameHa : type.nameFr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Lambar Lasisi' : 'Numéro de Licence'}
                  </label>
                  <input
                    type="text"
                    value={formData.license || ''}
                    onChange={(e) => setFormData({...formData, license: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                {currentLanguage === 'hausa' ? 'Wurin' : 'Localisation'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Lardi' : 'Région'}
                  </label>
                  <select
                    value={formData.region || ''}
                    onChange={(e) => {
                      setFormData({...formData, region: e.target.value, department: ''});
                    }}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{currentLanguage === 'hausa' ? 'Zaɓi Lardi' : 'Sélectionner Région'}</option>
                    {Object.keys(NIGER_REGIONS).map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Gunduma' : 'Département'}
                  </label>
                  <select
                    value={formData.department || ''}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    disabled={modalMode === 'view' || !formData.region}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{currentLanguage === 'hausa' ? 'Zaɓi Gunduma' : 'Sélectionner Département'}</option>
                    {availableDepartments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Adireshi (Faransanci)' : 'Adresse (Français)'}
                  </label>
                  <textarea
                    value={formData.address || ''}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    disabled={modalMode === 'view'}
                    rows={2}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Adireshi (Hausa)' : 'Adresse (Hausa)'}
                  </label>
                  <textarea
                    value={formData.addressHa || ''}
                    onChange={(e) => setFormData({...formData, addressHa: e.target.value})}
                    disabled={modalMode === 'view'}
                    rows={2}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Contact and Management */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                {currentLanguage === 'hausa' ? 'Hanyar Sadarwa da Gudanarwa' : 'Contact et Direction'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Wayar Tarho' : 'Téléphone'}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    disabled={modalMode === 'view'}
                    placeholder="+227 XX XX XX XX"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Imel' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Shugaban Cibiya (Faransanci)' : 'Directeur (Français)'}
                  </label>
                  <input
                    type="text"
                    value={formData.director || ''}
                    onChange={(e) => setFormData({...formData, director: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Shugaban Cibiya (Hausa)' : 'Directeur (Hausa)'}
                  </label>
                  <input
                    type="text"
                    value={formData.directorHa || ''}
                    onChange={(e) => setFormData({...formData, directorHa: e.target.value})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Capacity and Staff */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                {currentLanguage === 'hausa' ? 'Karfin Aiki da Ma\'aikata' : 'Capacité et Personnel'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Karfin Aiki' : 'Capacité Totale'}
                  </label>
                  <input
                    type="number"
                    value={formData.capacity || 0}
                    onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value) || 0})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Gadaje' : 'Nombre de Lits'}
                  </label>
                  <input
                    type="number"
                    value={formData.bedCount || 0}
                    onChange={(e) => setFormData({...formData, bedCount: parseInt(e.target.value) || 0})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {currentLanguage === 'hausa' ? 'Ma\'aikata' : 'Personnel'}
                  </label>
                  <input
                    type="number"
                    value={formData.staffCount || 0}
                    onChange={(e) => setFormData({...formData, staffCount: parseInt(e.target.value) || 0})}
                    disabled={modalMode === 'view'}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Services and Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.isActive || false}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  disabled={modalMode === 'view'}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'Yana Aiki' : 'Actif'}
                </span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasEmergencyService || false}
                  onChange={(e) => setFormData({...formData, hasEmergencyService: e.target.checked})}
                  disabled={modalMode === 'view'}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'Sabis Gaggawa' : 'Service d\'Urgence'}
                </span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasAmbulance || false}
                  onChange={(e) => setFormData({...formData, hasAmbulance: e.target.checked})}
                  disabled={modalMode === 'view'}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'Motar Asibiti' : 'Ambulance'}
                </span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.acceptsUSSD || false}
                  onChange={(e) => setFormData({...formData, acceptsUSSD: e.target.checked})}
                  disabled={modalMode === 'view'}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'USSD' : 'USSD'}
                </span>
              </label>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Soke' : 'Annuler'}
            </button>
            {modalMode !== 'view' && (
              <button
                onClick={() => handleSaveClinic(formData)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {currentLanguage === 'hausa' ? 'Adana' : 'Enregistrer'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              🏥 {currentLanguage === 'hausa' ? 'Sarrafa Cibiyoyin Kiwon Lafiya' : 'Gestion des Cliniques'}
            </h2>
            <p className="text-gray-600 mt-1">
              {currentLanguage === 'hausa' 
                ? 'Sarrafa cibiyoyin kiwon lafiya a duk lardunan Niger'
                : 'Gérer les établissements de santé dans toutes les régions du Niger'
              }
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleAddClinic}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>{currentLanguage === 'hausa' ? 'Ƙara Cibiya' : 'Ajouter Clinique'}</span>
            </button>
            <button className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              <Download size={20} />
              <span>{currentLanguage === 'hausa' ? 'Export' : 'Exporter'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-6 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={currentLanguage === 'hausa' ? 'Nema...' : 'Rechercher...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedRegion}
            onChange={(e) => {
              setSelectedRegion(e.target.value);
              setSelectedDepartment('');
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{currentLanguage === 'hausa' ? 'Duk Larduna' : 'Toutes Régions'}</option>
            {Object.keys(NIGER_REGIONS).map(region => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            disabled={!selectedRegion}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{currentLanguage === 'hausa' ? 'Duk Gundumomin' : 'Tous Départements'}</option>
            {selectedRegion && NIGER_REGIONS[selectedRegion as keyof typeof NIGER_REGIONS]?.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as keyof typeof CLINIC_TYPES)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{currentLanguage === 'hausa' ? 'Duk Nau\'o\'in' : 'Tous Types'}</option>
            {Object.entries(CLINIC_TYPES).map(([key, type]) => (
              <option key={key} value={key}>
                {currentLanguage === 'hausa' ? type.nameHa : type.nameFr}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{currentLanguage === 'hausa' ? 'Duk Hali' : 'Tous Statuts'}</option>
            <option value="active">{currentLanguage === 'hausa' ? 'Masu Aiki' : 'Actifs'}</option>
            <option value="inactive">{currentLanguage === 'hausa' ? 'Marasa Aiki' : 'Inactifs'}</option>
          </select>
        </div>
      </div>

      {/* Statistics */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">
                {currentLanguage === 'hausa' ? 'Jimillar Cibiyoyi' : 'Total Cliniques'}
              </p>
              <p className="text-2xl font-bold text-blue-900">{clinics.length}</p>
            </div>
            <div className="bg-blue-100 p-2 rounded-lg">
              <Building className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">
                {currentLanguage === 'hausa' ? 'Masu Aiki' : 'Actives'}
              </p>
              <p className="text-2xl font-bold text-green-900">
                {clinics.filter(c => c.isActive).length}
              </p>
            </div>
            <div className="bg-green-100 p-2 rounded-lg">
              <Activity className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">
                {currentLanguage === 'hausa' ? 'Asibitoci' : 'Hôpitaux'}
              </p>
              <p className="text-2xl font-bold text-red-900">
                {clinics.filter(c => c.type === 'hospital').length}
              </p>
            </div>
            <div className="bg-red-100 p-2 rounded-lg">
              <Stethoscope className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium">
                {currentLanguage === 'hausa' ? 'Sabis Gaggawa' : 'Service Urgence'}
              </p>
              <p className="text-2xl font-bold text-yellow-900">
                {clinics.filter(c => c.hasEmergencyService).length}
              </p>
            </div>
            <div className="bg-yellow-100 p-2 rounded-lg">
              <Clock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Clinics Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Cibiyar Lafiya' : 'Établissement'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Nau\'i' : 'Type'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Wurin' : 'Localisation'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Shugaba' : 'Directeur'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Karfi' : 'Capacité'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Hali' : 'Statut'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Ayyuka' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredClinics.map((clinic) => (
              <tr key={clinic.id} className="hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div>
                    <div className="font-medium text-gray-900">
                      {currentLanguage === 'hausa' ? clinic.nameHa : clinic.name}
                    </div>
                    <div className="text-sm text-gray-500">{clinic.license}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${CLINIC_TYPES[clinic.type].color}-100 text-${CLINIC_TYPES[clinic.type].color}-800`}>
                    {currentLanguage === 'hausa' 
                      ? CLINIC_TYPES[clinic.type].nameHa 
                      : CLINIC_TYPES[clinic.type].nameFr
                    }
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm">
                    <div className="font-medium">{clinic.region}</div>
                    <div className="text-gray-500">{clinic.department}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm font-medium text-gray-900">
                    {currentLanguage === 'hausa' ? clinic.directorHa : clinic.director}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm">
                    <div className="font-medium">{clinic.capacity} patients</div>
                    <div className="text-gray-500">{clinic.bedCount} lits • {clinic.staffCount} staff</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-col space-y-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      clinic.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {clinic.isActive 
                        ? (currentLanguage === 'hausa' ? 'Yana Aiki' : 'Actif')
                        : (currentLanguage === 'hausa' ? 'Baya Aiki' : 'Inactif')
                      }
                    </span>
                    <div className="flex space-x-1">
                      {clinic.hasEmergencyService && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                          {currentLanguage === 'hausa' ? 'Gaggawa' : 'Urgence'}
                        </span>
                      )}
                      {clinic.hasAmbulance && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {currentLanguage === 'hausa' ? 'Motar' : 'Ambulance'}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewClinic(clinic)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Duba' : 'Voir'}
                    >
                      <Search size={16} />
                    </button>
                    <button
                      onClick={() => handleEditClinic(clinic)}
                      className="text-yellow-600 hover:text-yellow-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteClinic(clinic)}
                      className="text-red-600 hover:text-red-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Share' : 'Supprimer'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredClinics.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            {currentLanguage === 'hausa' 
              ? 'Babu cibiyar lafiya da ta dace da binciken ku'
              : 'Aucune clinique ne correspond à votre recherche'
            }
          </div>
        </div>
      )}

      {showModal && <ClinicModal />}
    </div>
  );
};

export default ClinicManagementAdmin;