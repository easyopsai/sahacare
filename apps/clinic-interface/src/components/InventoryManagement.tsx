import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit2, Trash2, Search, Filter, AlertTriangle, TrendingUp, TrendingDown, Calendar, Download, Upload, Scan, RefreshCw } from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  nameHausa?: string;
  category: 'medication' | 'medical-supplies' | 'equipment' | 'consumables';
  categoryHausa?: string;
  description?: string;
  descriptionHausa?: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  unit: string;
  unitHausa?: string;
  unitPrice: number;
  currency: 'XOF' | 'USD';
  supplier: string;
  supplierHausa?: string;
  batchNumber?: string;
  expiryDate?: Date;
  location: string;
  locationHausa?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired' | 'damaged';
  lastUpdated: Date;
  lastRestockDate?: Date;
  isControlledSubstance: boolean;
  requiresPrescription: boolean;
  culturalNotes?: string;
  culturalNotesHausa?: string;
  ramadanConsiderations?: string;
  ramadanConsiderationsHausa?: string;
}

interface StockMovement {
  id: string;
  itemId: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'waste' | 'expired';
  quantity: number;
  reason: string;
  reasonHausa?: string;
  reference?: string;
  performedBy: string;
  performedAt: Date;
  notes?: string;
  notesHausa?: string;
  batchNumber?: string;
  cost?: number;
  patientId?: string;
  patientName?: string;
}

interface InventoryAlert {
  id: string;
  type: 'low-stock' | 'expiry-warning' | 'expired' | 'damaged' | 'recall';
  severity: 'info' | 'warning' | 'critical' | 'urgent';
  itemId: string;
  itemName: string;
  message: string;
  messageHausa?: string;
  createdAt: Date;
  isResolved: boolean;
  culturalImportance?: boolean;
}

interface InventoryManagementProps {
  language: 'hausa' | 'french';
  userRole: 'doctor' | 'nurse' | 'pharmacist' | 'admin';
}

const InventoryManagement: React.FC<InventoryManagementProps> = ({ language, userRole }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements' | 'alerts' | 'reports'>('inventory');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'expiry' | 'category'>('name');
  const [isLoading, setIsLoading] = useState(true);
  const [showLowStock, setShowLowStock] = useState(false);

  const translations = {
    hausa: {
      title: "Gudanar da Kayan Asibitin",
      inventory: "Kayan Asibitin",
      movements: "Motsawar Kaya",
      alerts: "Sanarwar Gaggawa",
      reports: "Rahotanni",
      addItem: "Ƙara Abu",
      editItem: "Gyara Abu",
      deleteItem: "Share Abu",
      searchPlaceholder: "Nemo kayan asibitin...",
      allCategories: "Dukan Nau'ikan",
      medication: "Magunguna",
      medicalSupplies: "Kayan Asibitin",
      equipment: "Kayan Aiki",
      consumables: "Abubuwan Amfani",
      allStatuses: "Dukan Halaye",
      inStock: "Akwai",
      lowStock: "Ƙaramar Hali",
      outOfStock: "Ba Akwai ba",
      expired: "Ya Ƙare",
      damaged: "Ya Lalace",
      name: "Suna",
      category: "Nau'i",
      currentStock: "Yanzu Akwai",
      minimumStock: "Mafi Ƙanƙanta",
      expiry: "Ranar Ƙarewa",
      location: "Wurin Ajiye",
      status: "Hali",
      supplier: "Mai Samarwa",
      price: "Farashin",
      unit: "Naúrar",
      description: "Bayanin",
      batchNumber: "Lambar Rukuni",
      save: "Ajiye",
      cancel: "Soke",
      edit: "Gyara",
      delete: "Share",
      restock: "Ƙara Kaya",
      transfer: "Mayarwa",
      waste: "Barna",
      adjustment: "Gyarawa",
      in: "Shigowa",
      out: "Fita",
      quantity: "Yawan",
      reason: "Dalili",
      reference: "Tunani",
      performedBy: "Wanda Ya Yi",
      performedAt: "Lokacin Yi",
      notes: "Bayanai",
      export: "Fitar",
      import: "Shigo",
      scan: "Duba",
      refresh: "Sabunta",
      lowStockAlert: "Gargaɗin Ƙarancin Kaya",
      expiryWarning: "Gargaɗin Ƙarewa",
      expiredAlert: "Sanarwar Ƙarewa",
      damagedAlert: "Gargaɗin Lalacewa",
      recall: "Janye",
      resolve: "Magance",
      urgent: "Gaggawa",
      critical: "Mai Tsanani",
      warning: "Gargaɗi",
      info: "Bayani",
      totalValue: "Jimillar Ƙima",
      totalItems: "Jimillar Kaya",
      lowStockItems: "Kayan Ƙarancin Hali",
      expiringItems: "Kayan da Suke Ƙarewa",
      ramadan: "Ramadan",
      prayerTime: "Lokacin Sallah",
      culturalNote: "Bayanin Al'ada"
    },
    french: {
      title: "Gestion des Stocks",
      inventory: "Inventaire",
      movements: "Mouvements",
      alerts: "Alertes",
      reports: "Rapports",
      addItem: "Ajouter Article",
      editItem: "Modifier Article",
      deleteItem: "Supprimer Article",
      searchPlaceholder: "Rechercher dans l'inventaire...",
      allCategories: "Toutes Catégories",
      medication: "Médicaments",
      medicalSupplies: "Fournitures Médicales",
      equipment: "Équipements",
      consumables: "Consommables",
      allStatuses: "Tous États",
      inStock: "En Stock",
      lowStock: "Stock Bas",
      outOfStock: "Rupture de Stock",
      expired: "Expiré",
      damaged: "Endommagé",
      name: "Nom",
      category: "Catégorie",
      currentStock: "Stock Actuel",
      minimumStock: "Stock Minimum",
      expiry: "Date d'Expiration",
      location: "Emplacement",
      status: "État",
      supplier: "Fournisseur",
      price: "Prix",
      unit: "Unité",
      description: "Description",
      batchNumber: "Numéro de Lot",
      save: "Enregistrer",
      cancel: "Annuler",
      edit: "Modifier",
      delete: "Supprimer",
      restock: "Réapprovisionner",
      transfer: "Transférer",
      waste: "Gaspillage",
      adjustment: "Ajustement",
      in: "Entrée",
      out: "Sortie",
      quantity: "Quantité",
      reason: "Raison",
      reference: "Référence",
      performedBy: "Effectué par",
      performedAt: "Effectué le",
      notes: "Notes",
      export: "Exporter",
      import: "Importer",
      scan: "Scanner",
      refresh: "Actualiser",
      lowStockAlert: "Alerte Stock Bas",
      expiryWarning: "Avertissement Expiration",
      expiredAlert: "Article Expiré",
      damagedAlert: "Alerte Article Endommagé",
      recall: "Rappel",
      resolve: "Résoudre",
      urgent: "Urgent",
      critical: "Critique",
      warning: "Avertissement",
      info: "Information",
      totalValue: "Valeur Totale",
      totalItems: "Total Articles",
      lowStockItems: "Articles en Rupture",
      expiringItems: "Articles Expirant",
      ramadan: "Ramadan",
      prayerTime: "Heure de Prière",
      culturalNote: "Note Culturelle"
    }
  };

  const t = translations[language];

  useEffect(() => {
    loadMockData();
    generateAlerts();
  }, []);

  const loadMockData = () => {
    const mockItems: InventoryItem[] = [
      {
        id: 'inv1',
        name: 'Paracétamol 500mg',
        nameHausa: 'Paracétamol 500mg',
        category: 'medication',
        description: 'Analgésique et antipyrétique',
        descriptionHausa: 'Maganin ciwo da zazzabi',
        currentStock: 450,
        minimumStock: 100,
        maximumStock: 1000,
        unit: 'comprimés',
        unitHausa: 'kwayoyi',
        unitPrice: 25,
        currency: 'XOF',
        supplier: 'Pharmacie Centrale du Niger',
        supplierHausa: 'Pharmacie Centrale ta Niger',
        batchNumber: 'PCN2024-001',
        expiryDate: new Date('2025-08-15'),
        location: 'Pharmacie - Étagère A1',
        locationHausa: 'Pharmacy - Shelf A1',
        status: 'in-stock',
        lastUpdated: new Date('2024-01-20T09:30:00'),
        lastRestockDate: new Date('2024-01-10T14:00:00'),
        isControlledSubstance: false,
        requiresPrescription: false,
        culturalNotes: 'Peut être pris pendant le Ramadan si nécessaire',
        culturalNotesHausa: 'Ana iya sha lokacin Ramadan idan ya zama dole',
        ramadanConsiderations: 'Administration possible entre Iftar et Suhur'
      },
      {
        id: 'inv2',
        name: 'Seringues 5ml jetables',
        nameHausa: 'Allurar 5ml masu zubar',
        category: 'medical-supplies',
        description: 'Seringues stériles à usage unique',
        descriptionHausa: 'Allurar tsafta don amfani guda daya',
        currentStock: 25,
        minimumStock: 50,
        maximumStock: 500,
        unit: 'pièces',
        unitHausa: 'guda',
        unitPrice: 150,
        currency: 'XOF',
        supplier: 'Medical Supplies Niger',
        supplierHausa: 'Kayan Likitanci Niger',
        batchNumber: 'MSN-SYR-2024',
        expiryDate: new Date('2026-12-31'),
        location: 'Salle de soins - Armoire B2',
        locationHausa: 'Dakin Jinyar - Akwatin B2',
        status: 'low-stock',
        lastUpdated: new Date('2024-01-22T11:15:00'),
        lastRestockDate: new Date('2023-12-15T10:00:00'),
        isControlledSubstance: false,
        requiresPrescription: false
      },
      {
        id: 'inv3',
        name: 'Tramadol 50mg',
        nameHausa: 'Tramadol 50mg',
        category: 'medication',
        description: 'Analgésique opiacé sous contrôle',
        descriptionHausa: 'Maganin ciwo mai karfi da kula',
        currentStock: 0,
        minimumStock: 20,
        maximumStock: 100,
        unit: 'ampoules',
        unitHausa: 'ampoules',
        unitPrice: 1200,
        currency: 'XOF',
        supplier: 'Pharmacie Centrale du Niger',
        supplierHausa: 'Pharmacie Centrale ta Niger',
        batchNumber: 'PCN2024-TRM',
        expiryDate: new Date('2025-06-30'),
        location: 'Pharmacie - Coffre sécurisé',
        locationHausa: 'Pharmacy - Akwatin tsaro',
        status: 'out-of-stock',
        lastUpdated: new Date('2024-01-23T16:45:00'),
        isControlledSubstance: true,
        requiresPrescription: true,
        culturalNotes: 'Usage déconseillé pendant le jeûne du Ramadan sauf urgence médicale',
        culturalNotesHausa: 'Bai dace a sha lokacin azumin Ramadan ba sai gaggawa ta likitanci'
      },
      {
        id: 'inv4',
        name: 'Gants latex stériles',
        nameHausa: 'Safar hannu na latex mai tsafta',
        category: 'medical-supplies',
        description: 'Gants d\'examen stériles taille M',
        descriptionHausa: 'Safar hannu na bincike mai tsafta girman M',
        currentStock: 180,
        minimumStock: 100,
        maximumStock: 1000,
        unit: 'boîtes',
        unitHausa: 'kwalaye',
        unitPrice: 2500,
        currency: 'XOF',
        supplier: 'Protection Santé Niger',
        supplierHausa: 'Kariyar Lafiya Niger',
        batchNumber: 'PSN-GLV-2024',
        expiryDate: new Date('2027-03-31'),
        location: 'Salle de soins - Distributeur C1',
        locationHausa: 'Dakin Jinyar - Raba C1',
        status: 'in-stock',
        lastUpdated: new Date('2024-01-21T08:20:00'),
        lastRestockDate: new Date('2024-01-05T09:00:00'),
        isControlledSubstance: false,
        requiresPrescription: false
      },
      {
        id: 'inv5',
        name: 'Insuline Rapide',
        nameHausa: 'Insulin Mai Sauri',
        category: 'medication',
        description: 'Insuline d\'action rapide pour diabétiques',
        descriptionHausa: 'Insulin mai sauri don marasa lafiyar sukari',
        currentStock: 12,
        minimumStock: 15,
        maximumStock: 50,
        unit: 'flacons',
        unitHausa: 'kwalabe',
        unitPrice: 8500,
        currency: 'XOF',
        supplier: 'Pharmacie Spécialisée Niamey',
        supplierHausa: 'Pharmacy na Musamman Niamey',
        batchNumber: 'PSN-INS-2024',
        expiryDate: new Date('2024-03-15'),
        location: 'Réfrigérateur pharmaceutique',
        locationHausa: 'Firij na magunguna',
        status: 'low-stock',
        lastUpdated: new Date('2024-01-23T14:30:00'),
        lastRestockDate: new Date('2024-01-08T16:00:00'),
        isControlledSubstance: false,
        requiresPrescription: true,
        culturalNotes: 'Injection possible pendant le Ramadan - nécessaire pour la santé',
        culturalNotesHausa: 'Ana iya yi allura lokacin Ramadan - yana da muhimmanci ga lafiya',
        ramadanConsiderations: 'Adaptation des horaires d\'injection selon les repas'
      }
    ];

    const mockMovements: StockMovement[] = [
      {
        id: 'mov1',
        itemId: 'inv1',
        type: 'out',
        quantity: 50,
        reason: 'Distribution aux patients',
        reasonHausa: 'Raba ga majiyyata',
        reference: 'DISP-2024-001',
        performedBy: 'Dr. Aminata Sow',
        performedAt: new Date('2024-01-20T10:30:00'),
        notes: 'Traitement de la fièvre - période post-vaccination',
        notesHausa: 'Maganin zazzabi - bayan allurar rigakafi',
        batchNumber: 'PCN2024-001',
        cost: 1250
      },
      {
        id: 'mov2',
        itemId: 'inv2',
        type: 'out',
        quantity: 100,
        reason: 'Campagne de vaccination',
        reasonHausa: 'Yaƙi da cututtuka',
        reference: 'VAC-2024-002',
        performedBy: 'Infirmière Zainab',
        performedAt: new Date('2024-01-19T14:15:00'),
        notes: 'Vaccination des enfants - programme national',
        notesHausa: 'Rigakafin yara - shirin ƙasa',
        batchNumber: 'MSN-SYR-2024'
      },
      {
        id: 'mov3',
        itemId: 'inv3',
        type: 'out',
        quantity: 20,
        reason: 'Urgences post-opératoires',
        reasonHausa: 'Gaggawa bayan tiyata',
        reference: 'SURG-2024-003',
        performedBy: 'Dr. Ibrahim Maiga',
        performedAt: new Date('2024-01-18T22:45:00'),
        notes: 'Gestion de la douleur post-chirurgicale',
        notesHausa: 'Gudanar da ciwo bayan tiyata',
        batchNumber: 'PCN2024-TRM',
        patientId: 'P001',
        patientName: 'Fatima Abdoul'
      }
    ];

    setItems(mockItems);
    setMovements(mockMovements);
    setIsLoading(false);
  };

  const generateAlerts = () => {
    const mockAlerts: InventoryAlert[] = [
      {
        id: 'alert1',
        type: 'low-stock',
        severity: 'warning',
        itemId: 'inv2',
        itemName: 'Seringues 5ml jetables',
        message: 'Stock faible: 25 unités restantes (minimum: 50)',
        messageHausa: 'Kayan ya ragu: 25 guda ya rage (mafi kadan: 50)',
        createdAt: new Date('2024-01-22T11:15:00'),
        isResolved: false
      },
      {
        id: 'alert2',
        type: 'low-stock',
        severity: 'critical',
        itemId: 'inv3',
        itemName: 'Tramadol 50mg',
        message: 'Rupture de stock critique: 0 unités disponibles',
        messageHausa: 'Babu kaya kwata-kwata: 0 guda akwai',
        createdAt: new Date('2024-01-23T16:45:00'),
        isResolved: false,
        culturalImportance: true
      },
      {
        id: 'alert3',
        type: 'expiry-warning',
        severity: 'urgent',
        itemId: 'inv5',
        itemName: 'Insuline Rapide',
        message: 'Expiration imminente: expire dans 50 jours',
        messageHausa: 'Yana gab da karewa: zai kare nan da kwanaki 50',
        createdAt: new Date('2024-01-20T08:00:00'),
        isResolved: false,
        culturalImportance: true
      }
    ];

    setAlerts(mockAlerts);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesLowStock = !showLowStock || item.currentStock <= item.minimumStock;

    return matchesSearch && matchesCategory && matchesStatus && matchesLowStock;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'stock':
        return b.currentStock - a.currentStock;
      case 'expiry':
        if (!a.expiryDate && !b.expiryDate) return 0;
        if (!a.expiryDate) return 1;
        if (!b.expiryDate) return -1;
        return a.expiryDate.getTime() - b.expiryDate.getTime();
      case 'category':
        return a.category.localeCompare(b.category);
      default:
        return 0;
    }
  });

  const getStatusBadgeColor = (status: string): string => {
    switch (status) {
      case 'in-stock': return 'bg-green-100 text-green-800';
      case 'low-stock': return 'bg-yellow-100 text-yellow-800';
      case 'out-of-stock': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      case 'damaged': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string): string => {
    switch (category) {
      case 'medication': return '💊';
      case 'medical-supplies': return '🧪';
      case 'equipment': return '🩺';
      case 'consumables': return '🧻';
      default: return '📦';
    }
  };

  const formatCurrency = (amount: number, currency: string): string => {
    if (currency === 'XOF') {
      return `${amount.toLocaleString()} FCFA`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const getDaysUntilExpiry = (expiryDate: Date): number => {
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const renderItemForm = () => {
    const item = selectedItem || {
      id: '',
      name: '',
      nameHausa: '',
      category: 'medication' as const,
      description: '',
      descriptionHausa: '',
      currentStock: 0,
      minimumStock: 0,
      maximumStock: 0,
      unit: '',
      unitHausa: '',
      unitPrice: 0,
      currency: 'XOF' as const,
      supplier: '',
      supplierHausa: '',
      batchNumber: '',
      expiryDate: undefined,
      location: '',
      locationHausa: '',
      status: 'in-stock' as const,
      lastUpdated: new Date(),
      isControlledSubstance: false,
      requiresPrescription: false,
      culturalNotes: '',
      culturalNotesHausa: '',
      ramadanConsiderations: ''
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedItem ? t.editItem : t.addItem}
          </h3>
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsAddingItem(false);
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <Package className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.name} (Français)
            </label>
            <input
              type="text"
              value={item.name}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nom du produit"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.name} (Hausa)
            </label>
            <input
              type="text"
              value={item.nameHausa || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Sunan kayan"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.category}
            </label>
            <select
              value={item.category}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="medication">{t.medication}</option>
              <option value="medical-supplies">{t.medicalSupplies}</option>
              <option value="equipment">{t.equipment}</option>
              <option value="consumables">{t.consumables}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.supplier}
            </label>
            <input
              type="text"
              value={item.supplier}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nom du fournisseur"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.currentStock}
            </label>
            <input
              type="number"
              value={item.currentStock}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.minimumStock}
            </label>
            <input
              type="number"
              value={item.minimumStock}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.unit}
            </label>
            <input
              type="text"
              value={item.unit}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="comprimés, ml, pièces..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.price}
            </label>
            <div className="flex">
              <input
                type="number"
                value={item.unitPrice}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                step="0.01"
              />
              <select
                value={item.currency}
                className="px-3 py-2 border border-gray-300 border-l-0 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="XOF">FCFA</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.batchNumber}
            </label>
            <input
              type="text"
              value={item.batchNumber || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Numéro de lot"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.expiry}
            </label>
            <input
              type="date"
              value={item.expiryDate ? item.expiryDate.toISOString().split('T')[0] : ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t.location}
          </label>
          <input
            type="text"
            value={item.location}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Emplacement de stockage"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t.culturalNote}
          </label>
          <textarea
            value={item.culturalNotes || ''}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Considérations culturelles et religieuses..."
          />
        </div>

        <div className="flex items-center space-x-4 mt-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={item.isControlledSubstance}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Substance contrôlée</span>
          </label>
          
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={item.requiresPrescription}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Prescription requise</span>
          </label>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsAddingItem(false);
            }}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsAddingItem(false);
            }}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
          >
            {t.save}
          </button>
        </div>
      </div>
    );
  };

  const renderInventoryTab = () => (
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
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allCategories}</option>
            <option value="medication">{t.medication}</option>
            <option value="medical-supplies">{t.medicalSupplies}</option>
            <option value="equipment">{t.equipment}</option>
            <option value="consumables">{t.consumables}</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.allStatuses}</option>
            <option value="in-stock">{t.inStock}</option>
            <option value="low-stock">{t.lowStock}</option>
            <option value="out-of-stock">{t.outOfStock}</option>
            <option value="expired">{t.expired}</option>
          </select>

          <label className="flex items-center px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-md">
            <input
              type="checkbox"
              checked={showLowStock}
              onChange={(e) => setShowLowStock(e.target.checked)}
              className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className="ml-2 text-sm text-yellow-700">Stock bas uniquement</span>
          </label>

          <button
            onClick={() => setIsAddingItem(true)}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {t.addItem}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.totalItems}</p>
              <p className="text-2xl font-bold text-gray-900">{items.length}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.lowStockItems}</p>
              <p className="text-2xl font-bold text-yellow-600">
                {items.filter(i => i.currentStock <= i.minimumStock).length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.expiringItems}</p>
              <p className="text-2xl font-bold text-orange-600">
                {items.filter(i => i.expiryDate && getDaysUntilExpiry(i.expiryDate) <= 90).length}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t.totalValue}</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(
                  items.reduce((total, item) => total + (item.currentStock * item.unitPrice), 0),
                  'XOF'
                )}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      {(isAddingItem || selectedItem) && renderItemForm()}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('name')}>
                  {t.name}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('category')}>
                  {t.category}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('stock')}>
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => setSortBy('expiry')}>
                  {t.expiry}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.location}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.status}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-2xl mr-3">{getCategoryIcon(item.category)}</div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {language === 'hausa' ? (item.nameHausa || item.name) : item.name}
                        </div>
                        <div className="text-sm text-gray-500">{item.batchNumber}</div>
                        {item.isControlledSubstance && (
                          <div className="text-xs text-red-600 font-medium">⚠️ Substance contrôlée</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {t[item.category as keyof typeof t]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <span className={item.currentStock <= item.minimumStock ? 'font-bold text-red-600' : ''}>
                        {item.currentStock}
                      </span>
                      /{item.maximumStock} {language === 'hausa' ? (item.unitHausa || item.unit) : item.unit}
                    </div>
                    {item.currentStock <= item.minimumStock && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Min: {item.minimumStock}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.expiryDate ? (
                      <div>
                        <div>{item.expiryDate.toLocaleDateString()}</div>
                        <div className={`text-xs ${
                          getDaysUntilExpiry(item.expiryDate) <= 30 ? 'text-red-600 font-medium' :
                          getDaysUntilExpiry(item.expiryDate) <= 90 ? 'text-orange-600' :
                          'text-gray-500'
                        }`}>
                          {getDaysUntilExpiry(item.expiryDate) > 0 ? 
                            `${getDaysUntilExpiry(item.expiryDate)} jours` : 
                            'Expiré'
                          }
                        </div>
                      </div>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {language === 'hausa' ? (item.locationHausa || item.location) : item.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(item.status)}`}>
                      {t[item.status.replace('-', '') as keyof typeof t]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <RefreshCw className="h-4 w-4" />
                      </button>
                      <button className="text-purple-600 hover:text-purple-900">
                        <Scan className="h-4 w-4" />
                      </button>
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

  const renderMovementsTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.movements}</h3>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors flex items-center gap-2">
            <Download className="h-4 w-4" />
            {t.export}
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau Mouvement
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Article
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.quantity}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.reason}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t.performedBy}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coût
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movements.map((movement) => {
                const item = items.find(i => i.id === movement.itemId);
                return (
                  <tr key={movement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {item?.name || 'Article inconnu'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {movement.batchNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        movement.type === 'in' ? 'bg-green-100 text-green-800' :
                        movement.type === 'out' ? 'bg-red-100 text-red-800' :
                        movement.type === 'adjustment' ? 'bg-blue-100 text-blue-800' :
                        movement.type === 'transfer' ? 'bg-purple-100 text-purple-800' :
                        movement.type === 'waste' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {movement.type === 'in' ? t.in :
                         movement.type === 'out' ? t.out :
                         movement.type === 'adjustment' ? t.adjustment :
                         movement.type === 'transfer' ? t.transfer :
                         movement.type === 'waste' ? t.waste :
                         movement.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={movement.type === 'in' ? 'text-green-600' : 'text-red-600'}>
                        {movement.type === 'in' ? '+' : '-'}{movement.quantity}
                      </span>
                      <span className="text-gray-500 ml-1">{item?.unit}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {language === 'hausa' ? (movement.reasonHausa || movement.reason) : movement.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movement.performedBy}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{movement.performedAt.toLocaleDateString()}</div>
                      <div className="text-xs">{movement.performedAt.toLocaleTimeString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movement.cost ? formatCurrency(movement.cost, 'XOF') : '-'}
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

  const renderAlertsTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.alerts}</h3>
        <div className="text-sm text-gray-500">
          {alerts.filter(a => !a.isResolved).length} alerte{alerts.filter(a => !a.isResolved).length !== 1 ? 's' : ''} active{alerts.filter(a => !a.isResolved).length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid gap-4">
        {alerts.filter(alert => !alert.isResolved).map((alert) => (
          <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
            alert.severity === 'critical' ? 'bg-red-50 border-red-400' :
            alert.severity === 'urgent' ? 'bg-orange-50 border-orange-400' :
            alert.severity === 'warning' ? 'bg-yellow-50 border-yellow-400' :
            'bg-blue-50 border-blue-400'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className={`h-5 w-5 ${
                    alert.severity === 'critical' ? 'text-red-400' :
                    alert.severity === 'urgent' ? 'text-orange-400' :
                    alert.severity === 'warning' ? 'text-yellow-400' :
                    'text-blue-400'
                  }`} />
                </div>
                <div className="ml-3">
                  <h4 className={`text-sm font-medium ${
                    alert.severity === 'critical' ? 'text-red-800' :
                    alert.severity === 'urgent' ? 'text-orange-800' :
                    alert.severity === 'warning' ? 'text-yellow-800' :
                    'text-blue-800'
                  }`}>
                    {alert.itemName}
                    {alert.culturalImportance && (
                      <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                        🕌 Important culturellement
                      </span>
                    )}
                  </h4>
                  <p className={`mt-1 text-sm ${
                    alert.severity === 'critical' ? 'text-red-700' :
                    alert.severity === 'urgent' ? 'text-orange-700' :
                    alert.severity === 'warning' ? 'text-yellow-700' :
                    'text-blue-700'
                  }`}>
                    {language === 'hausa' ? (alert.messageHausa || alert.message) : alert.message}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {alert.createdAt.toLocaleDateString()} à {alert.createdAt.toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  alert.severity === 'urgent' ? 'bg-orange-100 text-orange-800' :
                  alert.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {t[alert.severity as keyof typeof t]}
                </span>
                <button
                  className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                    alert.severity === 'critical' ? 'text-red-700 border-red-300 hover:bg-red-100' :
                    alert.severity === 'urgent' ? 'text-orange-700 border-orange-300 hover:bg-orange-100' :
                    alert.severity === 'warning' ? 'text-yellow-700 border-yellow-300 hover:bg-yellow-100' :
                    'text-blue-700 border-blue-300 hover:bg-blue-100'
                  }`}
                >
                  {t.resolve}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {alerts.filter(alert => alert.isResolved).length > 0 && (
        <div className="mt-8">
          <h4 className="text-md font-medium text-gray-900 mb-4">Alertes résolues</h4>
          <div className="space-y-2">
            {alerts.filter(alert => alert.isResolved).map((alert) => (
              <div key={alert.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{alert.itemName}</span>
                    <span className="ml-2 text-sm text-gray-500">
                      {language === 'hausa' ? (alert.messageHausa || alert.message) : alert.message}
                    </span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Résolu
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">{t.reports}</h3>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors flex items-center gap-2">
            <Download className="h-4 w-4" />
            Rapport PDF
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2">
            <Download className="h-4 w-4" />
            Rapport Excel
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Résumé des stocks</h4>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Articles en stock:</span>
              <span className="text-sm font-medium text-green-600">
                {items.filter(i => i.status === 'in-stock').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Stock bas:</span>
              <span className="text-sm font-medium text-yellow-600">
                {items.filter(i => i.status === 'low-stock').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Rupture:</span>
              <span className="text-sm font-medium text-red-600">
                {items.filter(i => i.status === 'out-of-stock').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Expirés:</span>
              <span className="text-sm font-medium text-gray-600">
                {items.filter(i => i.status === 'expired').length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Valeur par catégorie</h4>
          
          <div className="space-y-3">
            {['medication', 'medical-supplies', 'equipment', 'consumables'].map(category => {
              const categoryItems = items.filter(i => i.category === category);
              const totalValue = categoryItems.reduce((sum, item) => sum + (item.currentStock * item.unitPrice), 0);
              
              return (
                <div key={category} className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    {getCategoryIcon(category)} {t[category as keyof typeof t]}:
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(totalValue, 'XOF')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Considérations culturelles</h4>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">🕌 Articles Ramadan:</span>
              <span className="text-sm font-medium text-purple-600">
                {items.filter(i => i.ramadanConsiderations).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">⚠️ Substances contrôlées:</span>
              <span className="text-sm font-medium text-red-600">
                {items.filter(i => i.isControlledSubstance).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">📋 Prescription requise:</span>
              <span className="text-sm font-medium text-orange-600">
                {items.filter(i => i.requiresPrescription).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">📝 Notes culturelles:</span>
              <span className="text-sm font-medium text-blue-600">
                {items.filter(i => i.culturalNotes).length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Tendances des mouvements</h4>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">
                <TrendingUp className="h-4 w-4 inline text-green-500 mr-1" />
                Entrées (7 jours):
              </span>
              <span className="text-sm font-medium text-green-600">
                {movements.filter(m => m.type === 'in' && 
                  (new Date().getTime() - m.performedAt.getTime()) <= 7 * 24 * 60 * 60 * 1000
                ).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">
                <TrendingDown className="h-4 w-4 inline text-red-500 mr-1" />
                Sorties (7 jours):
              </span>
              <span className="text-sm font-medium text-red-600">
                {movements.filter(m => m.type === 'out' && 
                  (new Date().getTime() - m.performedAt.getTime()) <= 7 * 24 * 60 * 60 * 1000
                ).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Gaspillages:</span>
              <span className="text-sm font-medium text-orange-600">
                {movements.filter(m => m.type === 'waste').length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Prochaines expirations</h4>
          
          <div className="space-y-2">
            {items
              .filter(item => item.expiryDate && getDaysUntilExpiry(item.expiryDate) <= 90)
              .sort((a, b) => (a.expiryDate?.getTime() || 0) - (b.expiryDate?.getTime() || 0))
              .slice(0, 5)
              .map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 truncate">{item.name}</span>
                  <span className={`font-medium ${
                    getDaysUntilExpiry(item.expiryDate!) <= 30 ? 'text-red-600' :
                    getDaysUntilExpiry(item.expiryDate!) <= 60 ? 'text-orange-600' :
                    'text-yellow-600'
                  }`}>
                    {getDaysUntilExpiry(item.expiryDate!)}j
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Actions recommandées</h4>
          
          <div className="space-y-3">
            <div className="text-sm">
              <div className="flex items-center text-red-600 mb-1">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <span className="font-medium">Urgent</span>
              </div>
              <p className="text-gray-600 ml-6">
                Réapprovisionner {items.filter(i => i.status === 'out-of-stock').length} article(s) en rupture
              </p>
            </div>
            
            <div className="text-sm">
              <div className="flex items-center text-orange-600 mb-1">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="font-medium">Bientôt</span>
              </div>
              <p className="text-gray-600 ml-6">
                Vérifier {items.filter(i => i.expiryDate && getDaysUntilExpiry(i.expiryDate) <= 30).length} article(s) 
                expirant sous 30 jours
              </p>
            </div>
            
            <div className="text-sm">
              <div className="flex items-center text-blue-600 mb-1">
                <RefreshCw className="h-4 w-4 mr-2" />
                <span className="font-medium">Maintenance</span>
              </div>
              <p className="text-gray-600 ml-6">
                Mettre à jour les emplacements de stockage
              </p>
            </div>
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
          <p className="mt-4 text-gray-600">Chargement de l'inventaire...</p>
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
              <Package className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
            </div>
            <div className="text-sm text-gray-500">
              {filteredItems.length} article{filteredItems.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'inventory', label: t.inventory, icon: Package },
                { key: 'movements', label: t.movements, icon: TrendingUp },
                { key: 'alerts', label: t.alerts, icon: AlertTriangle },
                { key: 'reports', label: t.reports, icon: Filter }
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
                  {key === 'alerts' && alerts.filter(a => !a.isResolved).length > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {alerts.filter(a => !a.isResolved).length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6">
          {activeTab === 'inventory' && renderInventoryTab()}
          {activeTab === 'movements' && renderMovementsTab()}
          {activeTab === 'alerts' && renderAlertsTab()}
          {activeTab === 'reports' && renderReportsTab()}
        </div>
      </div>
    </div>
  );
};

export default InventoryManagement;