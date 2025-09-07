import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Move, Eye, EyeOff, Save, X, Check, AlertCircle, Settings, Users, Lock } from 'lucide-react';

interface NavigationItem {
  id: string;
  icon: string;
  nameHa: string;
  nameFr: string;
  badge?: string | number;
  badgeColor?: string;
  submenu?: NavigationItem[];
  visible: boolean;
  order: number;
  permissions?: string[];
  category?: string;
}

interface AdminMenuManagerProps {
  currentLanguage: 'hausa' | 'french';
  userRole: string;
  onMenuUpdate: (items: NavigationItem[]) => void;
}

const AdminMenuManager: React.FC<AdminMenuManagerProps> = ({
  currentLanguage,
  userRole,
  onMenuUpdate
}) => {
  const [menuItems, setMenuItems] = useState<NavigationItem[]>([]);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [draggedItem, setDraggedItem] = useState<NavigationItem | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Default menu structure
  const defaultMenuItems: NavigationItem[] = [
    {
      id: 'dashboard',
      icon: '📊',
      nameHa: 'Aloku',
      nameFr: 'Tableau de Bord',
      visible: true,
      order: 1,
      permissions: ['view_dashboard'],
      category: 'core'
    },
    {
      id: 'patients',
      icon: '👥',
      nameHa: 'Majiyyata',
      nameFr: 'Patients',
      badge: '8',
      badgeColor: 'bg-green-500',
      visible: true,
      order: 2,
      permissions: ['manage_patients'],
      category: 'core'
    },
    {
      id: 'appointments',
      icon: '📅',
      nameHa: 'RDV',
      nameFr: 'Rendez-vous',
      badge: '12',
      badgeColor: 'bg-blue-500',
      visible: true,
      order: 3,
      permissions: ['manage_appointments'],
      category: 'core'
    },
    {
      id: 'calendar',
      icon: '🗓️',
      nameHa: 'Kalanda',
      nameFr: 'Calendrier',
      visible: true,
      order: 4,
      permissions: ['view_calendar'],
      category: 'scheduling'
    },
    {
      id: 'schedule',
      icon: '👨‍⚕️',
      nameHa: 'Likitoci',
      nameFr: 'Médecins',
      visible: true,
      order: 5,
      permissions: ['manage_providers'],
      category: 'staff'
    },
    {
      id: 'cultural',
      icon: '☪️',
      nameHa: 'Al\'ada',
      nameFr: 'Culturel',
      visible: true,
      order: 6,
      permissions: ['view_cultural'],
      category: 'cultural'
    },
    {
      id: 'payments',
      icon: '💳',
      nameHa: 'Biyan Kuɗi',
      nameFr: 'Paiements',
      visible: true,
      order: 7,
      permissions: ['manage_payments'],
      category: 'financial'
    },
    {
      id: 'prescriptions',
      icon: '💊',
      nameHa: 'Magani',
      nameFr: 'Prescriptions',
      visible: true,
      order: 8,
      permissions: ['manage_prescriptions'],
      category: 'clinical'
    },
    {
      id: 'emr',
      icon: '📋',
      nameHa: 'Littafai',
      nameFr: 'Dossiers Médicaux',
      badge: '!',
      badgeColor: 'bg-yellow-500',
      visible: true,
      order: 9,
      permissions: ['manage_emr'],
      category: 'clinical'
    },
    {
      id: 'providers',
      icon: '🏥',
      nameHa: 'Cibiyoyi',
      nameFr: 'Réseau de Soins',
      visible: true,
      order: 10,
      permissions: ['manage_network'],
      category: 'network'
    },
    {
      id: 'tools',
      icon: '🛠️',
      nameHa: 'Kayan Aiki',
      nameFr: 'Outils',
      visible: true,
      order: 11,
      permissions: ['use_tools'],
      category: 'tools',
      submenu: [
        {
          id: 'print',
          icon: '🖨️',
          nameHa: 'Buga',
          nameFr: 'Impression',
          visible: true,
          order: 1,
          permissions: ['print_documents']
        },
        {
          id: 'ussd-test',
          icon: '📱',
          nameHa: 'USSD Gwaji',
          nameFr: 'Test USSD',
          visible: true,
          order: 2,
          permissions: ['test_ussd']
        },
        {
          id: 'monitoring',
          icon: '📊',
          nameHa: 'Dubawar API',
          nameFr: 'Monitoring API',
          visible: true,
          order: 3,
          permissions: ['view_monitoring']
        }
      ]
    },
    {
      id: 'admin',
      icon: '⚙️',
      nameHa: 'Gudanarwa',
      nameFr: 'Administration',
      badge: userRole === 'admin' ? '2' : undefined,
      badgeColor: 'bg-purple-500',
      visible: userRole === 'admin',
      order: 12,
      permissions: ['admin_access'],
      category: 'admin'
    }
  ];

  useEffect(() => {
    // Load menu configuration from localStorage or use defaults
    const savedMenu = localStorage.getItem('sahacare_menu_config');
    if (savedMenu) {
      try {
        setMenuItems(JSON.parse(savedMenu));
      } catch {
        setMenuItems(defaultMenuItems);
      }
    } else {
      setMenuItems(defaultMenuItems);
    }
  }, []);

  const saveMenuConfiguration = () => {
    localStorage.setItem('sahacare_menu_config', JSON.stringify(menuItems));
    onMenuUpdate(menuItems);
    setHasChanges(false);
  };

  const resetToDefaults = () => {
    setMenuItems(defaultMenuItems);
    setHasChanges(true);
  };

  const handleItemUpdate = (updatedItem: NavigationItem) => {
    const updateItemInList = (items: NavigationItem[]): NavigationItem[] => {
      return items.map(item => {
        if (item.id === updatedItem.id) {
          return updatedItem;
        }
        if (item.submenu) {
          return { ...item, submenu: updateItemInList(item.submenu) };
        }
        return item;
      });
    };

    setMenuItems(updateItemInList(menuItems));
    setEditingItem(null);
    setHasChanges(true);
  };

  const handleToggleVisibility = (itemId: string) => {
    const toggleVisibility = (items: NavigationItem[]): NavigationItem[] => {
      return items.map(item => {
        if (item.id === itemId) {
          return { ...item, visible: !item.visible };
        }
        if (item.submenu) {
          return { ...item, submenu: toggleVisibility(item.submenu) };
        }
        return item;
      });
    };

    setMenuItems(toggleVisibility(menuItems));
    setHasChanges(true);
  };

  const handleAddNewItem = () => {
    const newItem: NavigationItem = {
      id: `custom_${Date.now()}`,
      icon: '📄',
      nameHa: 'Sabon Abu',
      nameFr: 'Nouvel Élément',
      visible: true,
      order: menuItems.length + 1,
      permissions: [],
      category: 'custom'
    };

    setMenuItems([...menuItems, newItem]);
    setEditingItem(newItem);
    setIsAddingNew(true);
    setHasChanges(true);
  };

  const handleDeleteItem = (itemId: string) => {
    const deleteFromList = (items: NavigationItem[]): NavigationItem[] => {
      return items.filter(item => item.id !== itemId).map(item => {
        if (item.submenu) {
          return { ...item, submenu: deleteFromList(item.submenu) };
        }
        return item;
      });
    };

    setMenuItems(deleteFromList(menuItems));
    setHasChanges(true);
  };

  const handleDragStart = (item: NavigationItem) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetItem: NavigationItem) => {
    if (!draggedItem || draggedItem.id === targetItem.id) return;

    const reorderItems = (items: NavigationItem[]): NavigationItem[] => {
      const draggedIndex = items.findIndex(item => item.id === draggedItem.id);
      const targetIndex = items.findIndex(item => item.id === targetItem.id);

      if (draggedIndex === -1 || targetIndex === -1) return items;

      const newItems = [...items];
      const [removed] = newItems.splice(draggedIndex, 1);
      newItems.splice(targetIndex, 0, removed);

      return newItems.map((item, index) => ({ ...item, order: index + 1 }));
    };

    setMenuItems(reorderItems(menuItems));
    setDraggedItem(null);
    setHasChanges(true);
  };

  const categorizeItems = () => {
    const categories = new Map<string, NavigationItem[]>();
    
    menuItems.forEach(item => {
      const category = item.category || 'uncategorized';
      if (!categories.has(category)) {
        categories.set(category, []);
      }
      categories.get(category)!.push(item);
    });

    return categories;
  };

  const getCategoryName = (category: string) => {
    const names: Record<string, { ha: string; fr: string }> = {
      core: { ha: 'Muhimmai', fr: 'Essentiel' },
      scheduling: { ha: 'Shirye-shirye', fr: 'Planification' },
      staff: { ha: 'Ma\'aikata', fr: 'Personnel' },
      cultural: { ha: 'Al\'ada', fr: 'Culturel' },
      financial: { ha: 'Kuɗi', fr: 'Financier' },
      clinical: { ha: 'Likita', fr: 'Clinique' },
      network: { ha: 'Hanyar Sadarwa', fr: 'Réseau' },
      tools: { ha: 'Kayan Aiki', fr: 'Outils' },
      admin: { ha: 'Gudanarwa', fr: 'Administration' },
      custom: { ha: 'Keɓancewar', fr: 'Personnalisé' }
    };

    return currentLanguage === 'hausa' 
      ? names[category]?.ha || category 
      : names[category]?.fr || category;
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {currentLanguage === 'hausa' ? 'Gudanar da Menu' : 'Gestion du Menu'}
          </h2>
          <p className="text-gray-600 mt-1">
            {currentLanguage === 'hausa' 
              ? 'Sarrafa abubuwan da suke cikin menu na tsarin' 
              : 'Configurez les éléments du menu de navigation'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              previewMode 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {previewMode ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {currentLanguage === 'hausa' ? 'Kallo' : 'Aperçu'}
          </button>

          {hasChanges && (
            <button
              onClick={saveMenuConfiguration}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {currentLanguage === 'hausa' ? 'Ajiye' : 'Enregistrer'}
            </button>
          )}

          <button
            onClick={resetToDefaults}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            {currentLanguage === 'hausa' ? 'Sake Tsare' : 'Réinitialiser'}
          </button>
        </div>
      </div>

      {/* Status Bar */}
      {hasChanges && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
          <span className="text-yellow-800 text-sm">
            {currentLanguage === 'hausa' 
              ? 'Akwai canje-canje da ba a ajiye ba'
              : 'Modifications non sauvegardées'}
          </span>
        </div>
      )}

      {/* Menu Categories */}
      <div className="space-y-6">
        {Array.from(categorizeItems()).map(([category, items]) => (
          <div key={category} className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              {getCategoryName(category)}
              <span className="ml-2 text-sm text-gray-500">({items.length})</span>
            </h3>

            <div className="space-y-2">
              {items.sort((a, b) => a.order - b.order).map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(item)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(item)}
                  className={`bg-white border rounded-lg p-4 transition-all ${
                    item.visible ? 'border-gray-200' : 'border-gray-100 opacity-60'
                  } ${draggedItem?.id === item.id ? 'shadow-lg scale-105' : 'hover:shadow-md'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="cursor-move">
                        <Move className="h-5 w-5 text-gray-400" />
                      </div>

                      <span className="text-2xl">{item.icon}</span>

                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {currentLanguage === 'hausa' ? item.nameHa : item.nameFr}
                          </span>
                          {item.badge && (
                            <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${item.badgeColor}`}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center space-x-2">
                          <span>ID: {item.id}</span>
                          {item.permissions && item.permissions.length > 0 && (
                            <>
                              <span>•</span>
                              <Lock className="h-3 w-3" />
                              <span>{item.permissions.length} permissions</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleVisibility(item.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          item.visible 
                            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                        title={item.visible 
                          ? (currentLanguage === 'hausa' ? 'Ɓoye' : 'Masquer')
                          : (currentLanguage === 'hausa' ? 'Nuna' : 'Afficher')
                        }
                      >
                        {item.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>

                      <button
                        onClick={() => setEditingItem(item)}
                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                        title={currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {item.category === 'custom' && (
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          title={currentLanguage === 'hausa' ? 'Share' : 'Supprimer'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Submenu Items */}
                  {item.submenu && item.submenu.length > 0 && (
                    <div className="mt-3 ml-8 space-y-2">
                      {item.submenu.map((subItem) => (
                        <div key={subItem.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                          <span className="text-sm">{subItem.icon}</span>
                          <span className="text-sm text-gray-700">
                            {currentLanguage === 'hausa' ? subItem.nameHa : subItem.nameFr}
                          </span>
                          <div className="ml-auto">
                            <button
                              onClick={() => handleToggleVisibility(subItem.id)}
                              className={`p-1 rounded transition-colors ${
                                subItem.visible ? 'text-green-600' : 'text-gray-400'
                              }`}
                            >
                              {subItem.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add New Item Button */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={handleAddNewItem}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-gray-600 hover:text-blue-600"
        >
          <Plus className="h-6 w-6 mx-auto mb-2" />
          <span className="block text-sm font-medium">
            {currentLanguage === 'hausa' ? 'Ƙara Sabon Abu' : 'Ajouter un Nouvel Élément'}
          </span>
        </button>
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <MenuItemEditor
          item={editingItem}
          currentLanguage={currentLanguage}
          isNew={isAddingNew}
          onSave={handleItemUpdate}
          onCancel={() => {
            if (isAddingNew) {
              handleDeleteItem(editingItem.id);
              setIsAddingNew(false);
            }
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
};

// Menu Item Editor Modal Component
interface MenuItemEditorProps {
  item: NavigationItem;
  currentLanguage: 'hausa' | 'french';
  isNew: boolean;
  onSave: (item: NavigationItem) => void;
  onCancel: () => void;
}

const MenuItemEditor: React.FC<MenuItemEditorProps> = ({
  item,
  currentLanguage,
  isNew,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({ ...item });

  const availableIcons = [
    '📊', '👥', '📅', '🗓️', '👨‍⚕️', '☪️', '💳', '💊', '📋', '🏥', 
    '🛠️', '⚙️', '📄', '📝', '📱', '🖨️', '📈', '🔍', '🎯', '⭐',
    '🌟', '🔧', '📦', '🗂️', '📌', '🏷️', '🎨', '🔒', '🌐', '📡'
  ];

  const badgeColors = [
    'bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-yellow-500', 
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'
  ];

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-xl font-bold mb-6">
            {isNew 
              ? (currentLanguage === 'hausa' ? 'Ƙara Sabon Abu' : 'Ajouter un Élément')
              : (currentLanguage === 'hausa' ? 'Gyara Abu' : 'Modifier l\'Élément')
            }
          </h3>

          <div className="space-y-6">
            {/* Icon Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {currentLanguage === 'hausa' ? 'Alamar' : 'Icône'}
              </label>
              <div className="grid grid-cols-10 gap-2">
                {availableIcons.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`p-2 text-xl rounded border-2 transition-colors ${
                      formData.icon === icon 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Names */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Suna da Hausa' : 'Nom en Hausa'}
                </label>
                <input
                  type="text"
                  value={formData.nameHa}
                  onChange={(e) => setFormData({ ...formData, nameHa: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Hausa name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Suna da Faransanci' : 'Nom en Français'}
                </label>
                <input
                  type="text"
                  value={formData.nameFr}
                  onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nom français"
                />
              </div>
            </div>

            {/* Badge */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Alamar Badge' : 'Badge'}
                </label>
                <input
                  type="text"
                  value={formData.badge || ''}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Badge text"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentLanguage === 'hausa' ? 'Launin Badge' : 'Couleur Badge'}
                </label>
                <div className="flex space-x-2">
                  {badgeColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setFormData({ ...formData, badgeColor: color })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        formData.badgeColor === color ? 'border-gray-800' : 'border-gray-300'
                      } ${color}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Visibility */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="visible"
                checked={formData.visible}
                onChange={(e) => setFormData({ ...formData, visible: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="visible" className="ml-2 block text-sm text-gray-900">
                {currentLanguage === 'hausa' ? 'Nuna a menu' : 'Visible dans le menu'}
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Soke' : 'Annuler'}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Check className="h-4 w-4 mr-2" />
              {currentLanguage === 'hausa' ? 'Ajiye' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminMenuManager;