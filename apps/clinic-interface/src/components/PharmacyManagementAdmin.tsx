import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, MapPin, Phone, Clock, Filter, Download, Upload } from 'lucide-react';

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

interface Pharmacy {
  id: string;
  name: string;
  nameHa: string;
  region: string;
  department: string;
  address: string;
  addressHa: string;
  phone: string;
  email: string;
  license: string;
  pharmacist: string;
  pharmacistHa: string;
  operatingHours: {
    open: string;
    close: string;
    days: string[];
  };
  services: string[];
  servicesHa: string[];
  isActive: boolean;
  hasEmergencyService: boolean;
  acceptsMobileMoney: boolean;
  acceptedPayments: string[];
  lastInspection: string;
  expiryDate: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface PharmacyManagementAdminProps {
  currentLanguage: 'hausa' | 'french';
  userRole: string;
  onPharmacyUpdate?: (pharmacy: Pharmacy) => void;
}

const PharmacyManagementAdmin: React.FC<PharmacyManagementAdminProps> = ({
  currentLanguage,
  userRole,
  onPharmacyUpdate
}) => {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [filteredPharmacies, setFilteredPharmacies] = useState<Pharmacy[]>([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Mock pharmacy data
  useEffect(() => {
    const mockPharmacies: Pharmacy[] = [
      {
        id: '1',
        name: 'Pharmacie Centrale Niamey',
        nameHa: 'Kantin Magani Na Tsakiya Niamey',
        region: 'Niamey',
        department: 'Niamey II',
        address: 'Avenue de la Liberté, Niamey',
        addressHa: 'Titin \'Yanci, Niamey',
        phone: '+227 20 73 45 67',
        email: 'centrale@pharmacie-niger.ne',
        license: 'PH-NIA-2023-001',
        pharmacist: 'Dr. Aminatou Moussa',
        pharmacistHa: 'Dokta Aminatou Moussa',
        operatingHours: {
          open: '08:00',
          close: '20:00',
          days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
        },
        services: ['Médicaments génériques', 'Consultation', 'Vaccination', 'Tests rapides'],
        servicesHa: ['Magungunan gama-gari', 'Dubawa', 'Allura', 'Gwajin sauri'],
        isActive: true,
        hasEmergencyService: true,
        acceptsMobileMoney: true,
        acceptedPayments: ['Airtel Money', 'Moov Money', 'Espèces'],
        lastInspection: '2024-01-15',
        expiryDate: '2024-12-31',
        coordinates: { latitude: 13.5115, longitude: 2.1256 },
        createdAt: '2023-01-15T09:00:00Z',
        updatedAt: '2024-01-15T14:30:00Z'
      },
      {
        id: '2',
        name: 'Pharmacie Moderne Maradi',
        nameHa: 'Kantin Magani Na Zamani Maradi',
        region: 'Maradi',
        department: 'Maradi',
        address: 'Quartier Sabon Gari, Maradi',
        addressHa: 'Unguwar Sabon Gari, Maradi',
        phone: '+227 20 41 23 45',
        email: 'moderne@pharmacie-maradi.ne',
        license: 'PH-MAR-2023-002',
        pharmacist: 'Dr. Ibrahim Sani',
        pharmacistHa: 'Dokta Ibrahim Sani',
        operatingHours: {
          open: '08:30',
          close: '19:00',
          days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
        },
        services: ['Médicaments', 'Parapharmacie', 'Conseil pharmaceutique'],
        servicesHa: ['Magunguna', 'Kayan lafiya', 'Shawarwarin magani'],
        isActive: true,
        hasEmergencyService: false,
        acceptsMobileMoney: true,
        acceptedPayments: ['Airtel Money', 'Espèces'],
        lastInspection: '2024-02-10',
        expiryDate: '2024-11-30',
        coordinates: { latitude: 13.5025, longitude: 7.1014 },
        createdAt: '2023-02-01T10:00:00Z',
        updatedAt: '2024-02-10T11:15:00Z'
      }
    ];
    setPharmacies(mockPharmacies);
    setFilteredPharmacies(mockPharmacies);
  }, []);

  // Filter pharmacies based on search and filters
  useEffect(() => {
    let filtered = pharmacies.filter(pharmacy => {
      const matchesSearch = 
        pharmacy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.nameHa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.pharmacist.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.license.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRegion = !selectedRegion || pharmacy.region === selectedRegion;
      const matchesDepartment = !selectedDepartment || pharmacy.department === selectedDepartment;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && pharmacy.isActive) ||
        (statusFilter === 'inactive' && !pharmacy.isActive);

      return matchesSearch && matchesRegion && matchesDepartment && matchesStatus;
    });

    setFilteredPharmacies(filtered);
  }, [searchTerm, selectedRegion, selectedDepartment, statusFilter, pharmacies]);

  const handleAddPharmacy = () => {
    setSelectedPharmacy(null);
    setModalMode('add');
    setShowModal(true);
  };

  const handleEditPharmacy = (pharmacy: Pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleViewPharmacy = (pharmacy: Pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setModalMode('view');
    setShowModal(true);
  };

  const handleDeletePharmacy = (pharmacy: Pharmacy) => {
    if (window.confirm(
      currentLanguage === 'hausa' 
        ? `Ka tabbata kana son share ${pharmacy.nameHa}?`
        : `Êtes-vous sûr de vouloir supprimer ${pharmacy.name}?`
    )) {
      setPharmacies(prev => prev.filter(p => p.id !== pharmacy.id));
    }
  };

  const handleSavePharmacy = (pharmacyData: Partial<Pharmacy>) => {
    if (modalMode === 'add') {
      const newPharmacy: Pharmacy = {
        ...pharmacyData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Pharmacy;
      setPharmacies(prev => [...prev, newPharmacy]);
    } else if (modalMode === 'edit' && selectedPharmacy) {
      setPharmacies(prev => prev.map(p => 
        p.id === selectedPharmacy.id 
          ? { ...p, ...pharmacyData, updatedAt: new Date().toISOString() }
          : p
      ));
    }
    setShowModal(false);
  };

  const PharmacyModal = () => {
    const [formData, setFormData] = useState<Partial<Pharmacy>>(
      selectedPharmacy || {
        name: '',
        nameHa: '',
        region: '',
        department: '',
        address: '',
        addressHa: '',
        phone: '',
        email: '',
        license: '',
        pharmacist: '',
        pharmacistHa: '',
        operatingHours: {
          open: '08:00',
          close: '18:00',
          days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
        },
        services: [],
        servicesHa: [],
        isActive: true,
        hasEmergencyService: false,
        acceptsMobileMoney: false,
        acceptedPayments: []
      }
    );

    const availableDepartments = formData.region ? NIGER_REGIONS[formData.region as keyof typeof NIGER_REGIONS] || [] : [];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {modalMode === 'add' && (currentLanguage === 'hausa' ? 'Ƙara Kantin Magani' : 'Ajouter Pharmacie')}
              {modalMode === 'edit' && (currentLanguage === 'hausa' ? 'Gyara Kantin Magani' : 'Modifier Pharmacie')}
              {modalMode === 'view' && (currentLanguage === 'hausa' ? 'Duba Kantin Magani' : 'Voir Pharmacie')}
            </h3>
          </div>

          <div className="p-6 space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Sunan Kantin (Faransanci)' : 'Nom (Français)'}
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
                  {currentLanguage === 'hausa' ? 'Sunan Kantin (Hausa)' : 'Nom (Hausa)'}
                </label>
                <input
                  type="text"
                  value={formData.nameHa || ''}
                  onChange={(e) => setFormData({...formData, nameHa: e.target.value})}
                  disabled={modalMode === 'view'}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Location */}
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
            </div>

            {/* Contact Information */}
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
            </div>

            {/* License and Pharmacist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Sunan \'Dan Magani' : 'Pharmacien'}
                </label>
                <input
                  type="text"
                  value={formData.pharmacist || ''}
                  onChange={(e) => setFormData({...formData, pharmacist: e.target.value})}
                  disabled={modalMode === 'view'}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Status toggles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  {currentLanguage === 'hausa' ? 'Sabis Na Gaggawa' : 'Service d\'Urgence'}
                </span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.acceptsMobileMoney || false}
                  onChange={(e) => setFormData({...formData, acceptsMobileMoney: e.target.checked})}
                  disabled={modalMode === 'view'}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'Mobile Money' : 'Mobile Money'}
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
                onClick={() => handleSavePharmacy(formData)}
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
              🏥 {currentLanguage === 'hausa' ? 'Sarrafa Kantuna Magani' : 'Gestion des Pharmacies'}
            </h2>
            <p className="text-gray-600 mt-1">
              {currentLanguage === 'hausa' 
                ? 'Sarrafa kantuna magani a duk lardunan Niger'
                : 'Gérer les pharmacies dans toutes les régions du Niger'
              }
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleAddPharmacy}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>{currentLanguage === 'hausa' ? 'Ƙara Kantin' : 'Ajouter Pharmacie'}</span>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                {currentLanguage === 'hausa' ? 'Jimillar Kantuna' : 'Total Pharmacies'}
              </p>
              <p className="text-2xl font-bold text-blue-900">{pharmacies.length}</p>
            </div>
            <div className="bg-blue-100 p-2 rounded-lg">
              <MapPin className="text-blue-600" size={24} />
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
                {pharmacies.filter(p => p.isActive).length}
              </p>
            </div>
            <div className="bg-green-100 p-2 rounded-lg">
              <Clock className="text-green-600" size={24} />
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
                {pharmacies.filter(p => p.hasEmergencyService).length}
              </p>
            </div>
            <div className="bg-yellow-100 p-2 rounded-lg">
              <Phone className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">
                {currentLanguage === 'hausa' ? 'Mobile Money' : 'Mobile Money'}
              </p>
              <p className="text-2xl font-bold text-purple-900">
                {pharmacies.filter(p => p.acceptsMobileMoney).length}
              </p>
            </div>
            <div className="bg-purple-100 p-2 rounded-lg">
              <Phone className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Pharmacies Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Kantin Magani' : 'Pharmacie'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Wurin' : 'Localisation'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? '\'Dan Magani' : 'Pharmacien'}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">
                {currentLanguage === 'hausa' ? 'Wayar Tarho' : 'Téléphone'}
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
            {filteredPharmacies.map((pharmacy) => (
              <tr key={pharmacy.id} className="hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div>
                    <div className="font-medium text-gray-900">
                      {currentLanguage === 'hausa' ? pharmacy.nameHa : pharmacy.name}
                    </div>
                    <div className="text-sm text-gray-500">{pharmacy.license}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm">
                    <div className="font-medium">{pharmacy.region}</div>
                    <div className="text-gray-500">{pharmacy.department}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm font-medium text-gray-900">
                    {currentLanguage === 'hausa' ? pharmacy.pharmacistHa : pharmacy.pharmacist}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm text-gray-900">{pharmacy.phone}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      pharmacy.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {pharmacy.isActive 
                        ? (currentLanguage === 'hausa' ? 'Yana Aiki' : 'Actif')
                        : (currentLanguage === 'hausa' ? 'Baya Aiki' : 'Inactif')
                      }
                    </span>
                    {pharmacy.hasEmergencyService && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {currentLanguage === 'hausa' ? 'Gaggawa' : 'Urgence'}
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewPharmacy(pharmacy)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Duba' : 'Voir'}
                    >
                      <Search size={16} />
                    </button>
                    <button
                      onClick={() => handleEditPharmacy(pharmacy)}
                      className="text-yellow-600 hover:text-yellow-900 transition-colors"
                      title={currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeletePharmacy(pharmacy)}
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

      {filteredPharmacies.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            {currentLanguage === 'hausa' 
              ? 'Babu kantin magani da ya dace da binciken ku'
              : 'Aucune pharmacie ne correspond à votre recherche'
            }
          </div>
        </div>
      )}

      {showModal && <PharmacyModal />}
    </div>
  );
};

export default PharmacyManagementAdmin;