import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X, Search, Bell, Settings, User, LogOut, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavigationItem {
  id: string;
  icon: string;
  nameHa: string;
  nameFr: string;
  badge?: string | number;
  badgeColor?: string;
  submenu?: NavigationItem[];
}

interface ModernNavigationProps {
  currentView: string;
  currentLanguage: 'hausa' | 'french';
  userRole: 'admin' | 'manager' | 'receptionist' | 'doctor';
  onNavigationChange: (view: string) => void;
  onLanguageToggle: () => void;
  networkStatus: 'online' | 'offline' | 'slow';
}

const ModernNavigation: React.FC<ModernNavigationProps> = ({
  currentView,
  currentLanguage,
  userRole,
  onNavigationChange,
  onLanguageToggle,
  networkStatus
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(3);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Navigation items organized by category
  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      icon: '📅',
      nameHa: 'Aloku',
      nameFr: 'Planning',
      badge: '12',
      badgeColor: 'bg-blue-500'
    },
    {
      id: 'patients',
      icon: '👥',
      nameHa: 'Majiyyata',
      nameFr: 'Patients',
      badge: '8',
      badgeColor: 'bg-green-500'
    },
    {
      id: 'appointments',
      icon: '📝',
      nameHa: 'RDV',
      nameFr: 'RDV'
    },
    {
      id: 'schedule',
      icon: '👨‍⚕️',
      nameHa: 'Likitoci',
      nameFr: 'Médecins'
    },
    {
      id: 'calendar',
      icon: '🌙',
      nameHa: 'Kalanda',
      nameFr: 'Calendrier'
    },
    {
      id: 'cultural',
      icon: '☪️',
      nameHa: 'Al\'ada',
      nameFr: 'Culturel'
    },
    {
      id: 'payments',
      icon: '💳',
      nameHa: 'Biyan',
      nameFr: 'Paiements'
    },
    {
      id: 'prescriptions',
      icon: '💊',
      nameHa: 'Magani',
      nameFr: 'Prescriptions'
    },
    {
      id: 'emr',
      icon: '📋',
      nameHa: 'Littafai',
      nameFr: 'EMR',
      badge: '!',
      badgeColor: 'bg-yellow-500'
    },
    {
      id: 'providers',
      icon: '🏥',
      nameHa: 'Cibiyoyi',
      nameFr: 'Réseau'
    },
    {
      id: 'tools',
      icon: '🛠️',
      nameHa: 'Kayan Aiki',
      nameFr: 'Outils',
      submenu: [
        {
          id: 'print',
          icon: '🖨️',
          nameHa: 'Buga',
          nameFr: 'Print'
        },
        {
          id: 'ussd-test',
          icon: '📱',
          nameHa: 'USSD',
          nameFr: 'USSD'
        },
        {
          id: 'monitoring',
          icon: '📊',
          nameHa: 'Dubawar API',
          nameFr: 'Monitoring'
        }
      ]
    },
    {
      id: 'admin',
      icon: '⚙️',
      nameHa: 'Gudanarwa',
      nameFr: 'Admin',
      badge: userRole === 'admin' ? '2' : undefined,
      badgeColor: 'bg-purple-500'
    }
  ];

  // Filter navigation items based on search query
  const filteredItems = navigationItems.filter(item =>
    item.nameHa.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.nameFr.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle click outside to close sidebar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigationClick = (item: NavigationItem) => {
    if (item.submenu) {
      setActiveSubmenu(activeSubmenu === item.id ? null : item.id);
    } else {
      onNavigationChange(item.id);
      setIsSidebarOpen(false);
      setActiveSubmenu(null);
    }
  };

  const getNetworkStatusColor = () => {
    switch (networkStatus) {
      case 'online': return 'bg-green-500';
      case 'slow': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getNetworkStatusText = () => {
    switch (networkStatus) {
      case 'online': return currentLanguage === 'hausa' ? 'An Haɗa' : 'En ligne';
      case 'slow': return currentLanguage === 'hausa' ? 'Akan Tunawa' : 'Lent';
      case 'offline': return currentLanguage === 'hausa' ? 'An Katse' : 'Hors ligne';
      default: return currentLanguage === 'hausa' ? 'An Samu' : 'Inconnu';
    }
  };

  return (
    <>
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side - Logo and menu toggle */}
            <div className="flex items-center">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                aria-label="Toggle sidebar"
              >
                {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
              
              <div className="flex items-center ml-4">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">SC</span>
                  </div>
                </div>
                <div className="ml-3">
                  <h1 className="text-lg font-semibold text-gray-900">SahaCare</h1>
                  <p className="text-xs text-gray-500">
                    {currentLanguage === 'hausa' ? 'Tsarin Lafiya' : 'Santé Niger'}
                  </p>
                </div>
              </div>
            </div>

            {/* Center - Search bar */}
            <div className="flex-1 max-w-md mx-4">
              <div className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="w-full flex items-center justify-between px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <div className="flex items-center">
                    <Search className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-500">
                      {currentLanguage === 'hausa' ? 'Nemi...' : 'Rechercher...'}
                    </span>
                  </div>
                  <kbd className="px-2 py-1 text-xs bg-gray-200 rounded">
                    Ctrl+K
                  </kbd>
                </button>
                
                {isSearchOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={currentLanguage === 'hausa' ? 'Nemi abu...' : 'Rechercher un élément...'}
                      className="w-full px-4 py-3 border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                    <div className="max-h-64 overflow-y-auto">
                      {filteredItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            onNavigationChange(item.id);
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-4 py-3 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors text-left"
                        >
                          <div className="flex items-center">
                            <span className="text-lg mr-3">{item.icon}</span>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {currentLanguage === 'hausa' ? item.nameHa : item.nameFr}
                              </p>
                              <p className="text-xs text-gray-500">
                                {currentLanguage === 'hausa' ? item.nameFr : item.nameHa}
                              </p>
                            </div>
                            {item.badge && (
                              <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${item.badgeColor}`}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right side - Actions */}
            <div className="flex items-center space-x-4">
              {/* Network Status */}
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${getNetworkStatusColor()}`}></div>
                <span className="text-xs text-gray-600 hidden sm:block">
                  {getNetworkStatusText()}
                </span>
              </div>

              {/* Language Toggle */}
              <button
                onClick={onLanguageToggle}
                className="flex items-center space-x-1 px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                <span className="text-sm font-medium text-gray-700">
                  {currentLanguage === 'hausa' ? 'HA' : 'FR'}
                </span>
                <ChevronDown className="h-3 w-3 text-gray-500" />
              </button>

              {/* Notifications */}
              <div className="relative">
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors">
                  <Bell className="h-5 w-5" />
                  {notifications > 0 && (
                    <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
              </div>

              {/* User Menu */}
              <div className="relative">
                <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors">
                  <div className="h-6 w-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block">
                    {userRole}
                  </span>
                  <ChevronDown className="h-3 w-3 text-gray-500" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <div
        ref={sidebarRef}
        className={`fixed left-0 top-16 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out z-40 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {currentLanguage === 'hausa' ? 'Kewaya' : 'Navigation'}
            </h2>
            <nav className="space-y-1">
              {navigationItems.map((item) => (
                <div key={item.id}>
                  <button
                    onClick={() => handleNavigationClick(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentView === item.id
                        ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-lg mr-3">{item.icon}</span>
                      <span>{currentLanguage === 'hausa' ? item.nameHa : item.nameFr}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {item.badge && (
                        <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                      {item.submenu && (
                        <ChevronRight
                          className={`h-4 w-4 text-gray-400 transition-transform ${
                            activeSubmenu === item.id ? 'rotate-90' : ''
                          }`}
                        />
                      )}
                    </div>
                  </button>
                  
                  {item.submenu && activeSubmenu === item.id && (
                    <div className="ml-4 mt-1 space-y-1">
                      {item.submenu.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={() => {
                            onNavigationChange(subItem.id);
                            setIsSidebarOpen(false);
                            setActiveSubmenu(null);
                          }}
                          className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            currentView === subItem.id
                              ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                          }`}
                        >
                          <span className="text-sm mr-3">{subItem.icon}</span>
                          <span>{currentLanguage === 'hausa' ? subItem.nameHa : subItem.nameFr}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Quick Actions */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {currentLanguage === 'hausa' ? 'Ayyuka Da Sauran Su' : 'Actions Rapides'}
            </h3>
            <div className="space-y-2">
              <button className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                <HelpCircle className="h-4 w-4 mr-3 text-gray-400" />
                {currentLanguage === 'hausa' ? 'Taimako' : 'Aide'}
              </button>
              <button className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                <Settings className="h-4 w-4 mr-3 text-gray-400" />
                {currentLanguage === 'hausa' ? 'Saiti' : 'Paramètres'}
              </button>
              <button className="w-full flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <LogOut className="h-4 w-4 mr-3 text-red-400" />
                {currentLanguage === 'hausa' ? 'Fita' : 'Déconnexion'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </>
  );
};

export default ModernNavigation;