import React, { useState, useEffect } from 'react';
import type { UserRole } from '@sahacare/shared-types';
import { servicePricing as defaultServicePricing } from '../utils/servicePricing';

interface ServicePricingAdminProps {
  currentLanguage: 'hausa' | 'french';
  userRole: UserRole;
  onPricingUpdate?: (updatedPricing: Record<string, number>) => void;
}

interface ServiceEditData {
  id: string;
  name: string;
  price: number;
  category: 'consultation' | 'specialist' | 'emergency' | 'vaccination' | 'other';
  isEditing: boolean;
}

const translations = {
  hausa: {
    title: 'Sarrafa Farashin Sabis',
    subtitle: 'Saka, sabunta ko share farashin sabis na asibiti',
    addService: 'Ƙara Sabis Sabo',
    serviceName: 'Sunan Sabis',
    servicePrice: 'Farashin Sabis',
    category: 'Nau\'i',
    actions: 'Ayyuka',
    edit: 'Gyara',
    delete: 'Share',
    save: 'Ajiye',
    cancel: 'Soke',
    confirmDelete: 'Ka tabbata kana son share wannan sabis?',
    priceUpdated: 'An sabunta farashin',
    serviceAdded: 'An ƙara sabis',
    serviceDeleted: 'An share sabis',
    categories: {
      consultation: 'Dubawa na yau da kullun',
      specialist: 'Likitoci na musamman',
      emergency: 'Gaggawa',
      vaccination: 'Allura',
      other: 'Sauran'
    },
    placeholder: {
      serviceName: 'Rubuta sunan sabis',
      price: 'Rubuta farashin (FCFA)'
    },
    validation: {
      nameRequired: 'Sunan sabis ya zama dole',
      priceRequired: 'Farashin ya zama dole',
      priceInvalid: 'Farashin ya zama lissafi'
    }
  },
  french: {
    title: 'Gestion des Tarifs de Services',
    subtitle: 'Ajouter, modifier ou supprimer les tarifs des services médicaux',
    addService: 'Ajouter un Nouveau Service',
    serviceName: 'Nom du Service',
    servicePrice: 'Prix du Service',
    category: 'Catégorie',
    actions: 'Actions',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    confirmDelete: 'Êtes-vous sûr de vouloir supprimer ce service?',
    priceUpdated: 'Prix mis à jour',
    serviceAdded: 'Service ajouté',
    serviceDeleted: 'Service supprimé',
    categories: {
      consultation: 'Consultations générales',
      specialist: 'Consultations spécialisées',
      emergency: 'Urgences',
      vaccination: 'Vaccinations',
      other: 'Autres'
    },
    placeholder: {
      serviceName: 'Entrer le nom du service',
      price: 'Entrer le prix (FCFA)'
    },
    validation: {
      nameRequired: 'Le nom du service est obligatoire',
      priceRequired: 'Le prix est obligatoire',
      priceInvalid: 'Le prix doit être un nombre'
    }
  }
};

const ServicePricingAdmin: React.FC<ServicePricingAdminProps> = ({
  currentLanguage,
  userRole,
  onPricingUpdate
}) => {
  const [services, setServices] = useState<ServiceEditData[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newService, setNewService] = useState({
    name: '',
    price: '',
    category: 'consultation' as ServiceEditData['category']
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const t = translations[currentLanguage];

  // Initialize services from default pricing
  useEffect(() => {
    const initialServices: ServiceEditData[] = Object.entries(defaultServicePricing).map(([name, price], index) => ({
      id: `service-${index}`,
      name,
      price,
      category: categorizeService(name),
      isEditing: false
    }));
    setServices(initialServices);
  }, []);

  const categorizeService = (serviceName: string): ServiceEditData['category'] => {
    const name = serviceName.toLowerCase();
    if (name.includes('urgence') || name.includes('gaggawa') || name.includes('emergency')) return 'emergency';
    if (name.includes('vaccination') || name.includes('allura') || name.includes('vaccine')) return 'vaccination';
    if (name.includes('cardiaque') || name.includes('spécialisé') || name.includes('bilan')) return 'specialist';
    if (name.includes('consultation') || name.includes('dubawa')) return 'consultation';
    return 'other';
  };

  const handleAddService = () => {
    if (!newService.name || !newService.price) {
      alert(t.validation.nameRequired);
      return;
    }

    const price = parseInt(newService.price);
    if (isNaN(price) || price <= 0) {
      alert(t.validation.priceInvalid);
      return;
    }

    const serviceData: ServiceEditData = {
      id: `service-${Date.now()}`,
      name: newService.name,
      price,
      category: newService.category,
      isEditing: false
    };

    setServices(prev => [...prev, serviceData]);
    setNewService({ name: '', price: '', category: 'consultation' });
    setShowAddForm(false);
    
    // Notify parent component
    updatePricingContext();
    alert(t.serviceAdded);
  };

  const handleEditService = (id: string) => {
    setServices(prev => prev.map(service =>
      service.id === id ? { ...service, isEditing: true } : { ...service, isEditing: false }
    ));
  };

  const handleSaveService = (id: string, name: string, price: string) => {
    const numPrice = parseInt(price);
    if (!name || isNaN(numPrice) || numPrice <= 0) {
      alert(t.validation.priceInvalid);
      return;
    }

    setServices(prev => prev.map(service =>
      service.id === id ? { ...service, name, price: numPrice, isEditing: false } : service
    ));
    
    updatePricingContext();
    alert(t.priceUpdated);
  };

  const handleDeleteService = (id: string) => {
    if (confirm(t.confirmDelete)) {
      setServices(prev => prev.filter(service => service.id !== id));
      updatePricingContext();
      alert(t.serviceDeleted);
    }
  };

  const handleCancelEdit = (id: string) => {
    setServices(prev => prev.map(service =>
      service.id === id ? { ...service, isEditing: false } : service
    ));
  };

  const updatePricingContext = () => {
    if (onPricingUpdate) {
      const updatedPricing: Record<string, number> = {};
      services.forEach(service => {
        updatedPricing[service.name] = service.price;
      });
      onPricingUpdate(updatedPricing);
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Check if user has admin access
  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
        <div className="text-red-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {currentLanguage === 'hausa' ? 'Babu Izini' : 'Accès Refusé'}
        </h3>
        <p className="text-gray-600">
          {currentLanguage === 'hausa' 
            ? 'Kana bukatar matsayin gudanarwa don samun damar wannan sashe'
            : 'Vous devez avoir les droits d\'administrateur pour accéder à cette section'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="service-pricing-admin bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="bg-blue-50 border-b border-blue-200 p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{t.title}</h1>
            <p className="text-gray-600">{t.subtitle}</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              {userRole === 'admin' ? 'Admin' : 'Manager'}
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-sm text-gray-600">
              🇳🇪 Niger Healthcare
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder={currentLanguage === 'hausa' ? 'Bincika sabis...' : 'Rechercher un service...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">{currentLanguage === 'hausa' ? 'Dukan nau\'i' : 'Toutes catégories'}</option>
              {Object.entries(t.categories).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Add Service Button */}
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {t.addService}
          </button>
        </div>
      </div>

      {/* Add Service Form */}
      {showAddForm && (
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.serviceName} *
              </label>
              <input
                type="text"
                value={newService.name}
                onChange={(e) => setNewService(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t.placeholder.serviceName}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.servicePrice} *
              </label>
              <input
                type="number"
                value={newService.price}
                onChange={(e) => setNewService(prev => ({ ...prev, price: e.target.value }))}
                placeholder={t.placeholder.price}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.category}
              </label>
              <select
                value={newService.category}
                onChange={(e) => setNewService(prev => ({ ...prev, category: e.target.value as ServiceEditData['category'] }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {Object.entries(t.categories).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAddService}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
            >
              {t.save}
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Services Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.serviceName}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.category}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.servicePrice}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.actions}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredServices.map((service) => (
              <ServiceRow
                key={service.id}
                service={service}
                translations={t}
                onEdit={handleEditService}
                onSave={handleSaveService}
                onDelete={handleDeleteService}
                onCancel={handleCancelEdit}
              />
            ))}
          </tbody>
        </table>
        
        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-gray-500">
              {currentLanguage === 'hausa' ? 'Babu sabis da ya dace da bincikar' : 'Aucun service trouvé'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Service Row Component for inline editing
const ServiceRow: React.FC<{
  service: ServiceEditData;
  translations: any;
  onEdit: (id: string) => void;
  onSave: (id: string, name: string, price: string) => void;
  onDelete: (id: string) => void;
  onCancel: (id: string) => void;
}> = ({ service, translations: t, onEdit, onSave, onDelete, onCancel }) => {
  const [editName, setEditName] = useState(service.name);
  const [editPrice, setEditPrice] = useState(service.price.toString());

  if (service.isEditing) {
    return (
      <tr className="bg-blue-50">
        <td className="px-6 py-4">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </td>
        <td className="px-6 py-4">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {t.categories[service.category]}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center">
            <input
              type="number"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mr-2"
            />
            <span className="text-sm text-gray-500">FCFA</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex space-x-2">
            <button
              onClick={() => onSave(service.id, editName, editPrice)}
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              {t.save}
            </button>
            <button
              onClick={() => onCancel(service.id)}
              className="text-gray-600 hover:text-gray-800 text-sm font-medium"
            >
              {t.cancel}
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{service.name}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {t.categories[service.category]}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 font-medium">
          {service.price.toLocaleString()} FCFA
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(service.id)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {t.edit}
          </button>
          <button
            onClick={() => onDelete(service.id)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            {t.delete}
          </button>
        </div>
      </td>
    </tr>
  );
};

export default ServicePricingAdmin;