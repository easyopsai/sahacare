import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, X, Search, Bell, User, ChevronDown, Settings, LogOut, 
  HelpCircle, Shield, Globe, Moon, Sun, Wifi, WifiOff, Activity,
  Calendar, MessageSquare, Heart, Award, Zap
} from 'lucide-react';

interface ModernTopNavigationProps {
  currentLanguage: 'hausa' | 'french';
  userRole: 'admin' | 'manager' | 'receptionist' | 'doctor';
  userName?: string;
  userAvatar?: string;
  networkStatus: 'online' | 'offline' | 'slow';
  notifications: number;
  onMenuToggle: () => void;
  onLanguageToggle: () => void;
  onLogout?: () => void;
  onSettingsClick?: () => void;
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
  isDarkMode?: boolean;
  onThemeToggle?: () => void;
}

const ModernTopNavigation: React.FC<ModernTopNavigationProps> = ({
  currentLanguage,
  userRole,
  userName = 'Dr. Sani',
  userAvatar,
  networkStatus,
  notifications,
  onMenuToggle,
  onLanguageToggle,
  onLogout,
  onSettingsClick,
  onNotificationClick,
  onProfileClick,
  isDarkMode = false,
  onThemeToggle
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNetworkStatusIcon = () => {
    switch (networkStatus) {
      case 'online':
        return <Wifi className="h-4 w-4 text-green-500" />;
      case 'slow':
        return <Activity className="h-4 w-4 text-yellow-500" />;
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-500" />;
      default:
        return <Wifi className="h-4 w-4 text-gray-400" />;
    }
  };

  const getNetworkStatusText = () => {
    switch (networkStatus) {
      case 'online':
        return currentLanguage === 'hausa' ? 'An Haɗa' : 'En ligne';
      case 'slow':
        return currentLanguage === 'hausa' ? 'Akan Tunawa' : 'Lent';
      case 'offline':
        return currentLanguage === 'hausa' ? 'An Katse' : 'Hors ligne';
      default:
        return currentLanguage === 'hausa' ? 'An Samu' : 'Inconnu';
    }
  };

  const getRoleIcon = () => {
    switch (userRole) {
      case 'admin':
        return <Shield className="h-4 w-4" />;
      case 'doctor':
        return <Heart className="h-4 w-4" />;
      case 'manager':
        return <Award className="h-4 w-4" />;
      case 'receptionist':
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleColor = () => {
    switch (userRole) {
      case 'admin':
        return 'from-purple-500 to-indigo-600';
      case 'doctor':
        return 'from-blue-500 to-cyan-600';
      case 'manager':
        return 'from-orange-500 to-red-600';
      case 'receptionist':
        return 'from-green-500 to-emerald-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  // Mock notifications data
  const mockNotifications = [
    {
      id: 1,
      title: currentLanguage === 'hausa' ? 'Sabon RDV' : 'Nouveau RDV',
      message: currentLanguage === 'hausa' ? 'Hajiya Aisha ta bukaci RDV' : 'Mme Aisha demande un RDV',
      time: '5 min',
      type: 'appointment',
      priority: 'high'
    },
    {
      id: 2,
      title: currentLanguage === 'hausa' ? 'Biya Kuɗi' : 'Paiement',
      message: currentLanguage === 'hausa' ? 'Biyan kuɗi ya zo' : 'Paiement reçu',
      time: '15 min',
      type: 'payment',
      priority: 'medium'
    },
    {
      id: 3,
      title: currentLanguage === 'hausa' ? 'Tsarin Sabontawa' : 'Mise à jour',
      message: currentLanguage === 'hausa' ? 'Akwai sabon sabuntawa' : 'Nouvelle mise à jour disponible',
      time: '1h',
      type: 'system',
      priority: 'low'
    }
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo & Menu */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onMenuToggle}
              className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 hover:scale-105"
              aria-label="Toggle menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className={`h-10 w-10 bg-gradient-to-br ${getRoleColor()} rounded-xl flex items-center justify-center shadow-lg`}>
                  <span className="text-white font-bold text-lg">SC</span>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-green-400 h-4 w-4 rounded-full border-2 border-white flex items-center justify-center">
                  <Zap className="h-2 w-2 text-white" />
                </div>
              </div>
              
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  SahaCare
                </h1>
                <p className="text-xs text-gray-500 font-medium">
                  {currentLanguage === 'hausa' ? 'Tsarin Lafiya Niger' : 'Santé Numérique Niger'}
                </p>
              </div>
            </div>
          </div>

          {/* Center Section - Search */}
          <div className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <div className={`flex items-center transition-all duration-300 ${
                searchFocused 
                  ? 'bg-blue-50 ring-2 ring-blue-500 ring-opacity-20' 
                  : 'bg-gray-50 hover:bg-gray-100'
              } rounded-xl border border-gray-200`}>
                <Search className={`ml-4 h-5 w-5 transition-colors ${
                  searchFocused ? 'text-blue-500' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder={currentLanguage === 'hausa' ? 'Nemi patients, RDV...' : 'Rechercher patients, RDV...'}
                  className="flex-1 px-4 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none"
                />
                <div className="mr-4 text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded-md font-mono">
                  Ctrl+K
                </div>
              </div>

              {/* Search Suggestions */}
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-10 p-2">
                  <div className="text-xs text-gray-500 px-3 py-2">
                    {currentLanguage === 'hausa' ? 'Shawara' : 'Suggestions'}
                  </div>
                  <button className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span>Patient: Aisha Ibrahim</span>
                    </div>
                  </button>
                  <button className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>RDV: 14h30 - Dr. Sani</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Section - Actions */}
          <div className="flex items-center space-x-2">
            {/* Network Status */}
            <div className="hidden sm:flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
              {getNetworkStatusIcon()}
              <span className="text-xs font-medium text-gray-600">
                {getNetworkStatusText()}
              </span>
            </div>

            {/* Language Toggle */}
            <button
              onClick={onLanguageToggle}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 transition-all duration-200 hover:scale-105"
            >
              <Globe className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-700">
                {currentLanguage === 'hausa' ? 'HA' : 'FR'}
              </span>
              <ChevronDown className="h-3 w-3 text-gray-500" />
            </button>

            {/* Theme Toggle */}
            {onThemeToggle && (
              <button
                onClick={onThemeToggle}
                className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
                title={isDarkMode ? 'Light mode' : 'Dark mode'}
              >
                {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            )}

            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  onNotificationClick?.();
                }}
                className="relative p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105 group"
              >
                <Bell className="h-5 w-5" />
                {notifications > 0 && (
                  <div className="absolute top-1 right-1 flex items-center justify-center">
                    <span className="h-5 w-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                      {notifications > 9 ? '9+' : notifications}
                    </span>
                  </div>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-20">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {currentLanguage === 'hausa' ? 'Sanarwa' : 'Notifications'}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {notifications} {currentLanguage === 'hausa' ? 'sababbi' : 'nouvelles'}
                    </p>
                  </div>
                  
                  <div className="max-h-64 overflow-y-auto">
                    {mockNotifications.map((notification) => (
                      <div key={notification.id} className="p-4 hover:bg-gray-50 border-b border-gray-100 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            notification.priority === 'high' ? 'bg-red-100' :
                            notification.priority === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                          }`}>
                            {notification.type === 'appointment' ? <Calendar className="h-4 w-4 text-blue-600" /> :
                             notification.type === 'payment' ? <Zap className="h-4 w-4 text-green-600" /> :
                             <Settings className="h-4 w-4 text-gray-600" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                            <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 border-t border-gray-100">
                    <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                      {currentLanguage === 'hausa' ? 'Duba Duka' : 'Voir tout'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-50 transition-all duration-200 hover:scale-105 group"
              >
                <div className="flex items-center space-x-2">
                  <div className={`h-8 w-8 bg-gradient-to-br ${getRoleColor()} rounded-lg flex items-center justify-center shadow-lg`}>
                    {userAvatar ? (
                      <img src={userAvatar} alt={userName} className="h-8 w-8 rounded-lg object-cover" />
                    ) : (
                      <span className="text-white font-semibold text-sm">
                        {userName.split(' ').map(n => n[0]).join('')}
                      </span>
                    )}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-semibold text-gray-900">{userName}</p>
                    <div className="flex items-center space-x-1">
                      {getRoleIcon()}
                      <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                    </div>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500 group-hover:text-gray-700" />
              </button>

              {/* User Dropdown */}
              {showUserMenu && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-20">
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className={`h-12 w-12 bg-gradient-to-br ${getRoleColor()} rounded-xl flex items-center justify-center`}>
                        {userAvatar ? (
                          <img src={userAvatar} alt={userName} className="h-12 w-12 rounded-xl object-cover" />
                        ) : (
                          <span className="text-white font-bold">
                            {userName.split(' ').map(n => n[0]).join('')}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{userName}</p>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          {getRoleIcon()}
                          <span className="capitalize">{userRole}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => {
                        onProfileClick?.();
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <User className="h-4 w-4" />
                      <span>{currentLanguage === 'hausa' ? 'Bayanin Sirri' : 'Profil'}</span>
                    </button>

                    <button
                      onClick={() => {
                        onSettingsClick?.();
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      <span>{currentLanguage === 'hausa' ? 'Saiti' : 'Paramètres'}</span>
                    </button>

                    <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                      <HelpCircle className="h-4 w-4" />
                      <span>{currentLanguage === 'hausa' ? 'Taimako' : 'Aide'}</span>
                    </button>
                  </div>

                  <div className="p-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        onLogout?.();
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{currentLanguage === 'hausa' ? 'Fita' : 'Déconnexion'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default ModernTopNavigation;