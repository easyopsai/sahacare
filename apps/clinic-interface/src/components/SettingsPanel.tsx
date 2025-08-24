import React, { useState, useEffect } from 'react';

interface ClinicSettings {
  // Basic Info
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  clinicEmail?: string;
  clinicLicense: string;
  
  // Localization
  defaultLanguage: 'hausa' | 'french';
  supportedLanguages: ('hausa' | 'french')[];
  timezone: string;
  dateFormat: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd';
  
  // Cultural Settings
  enablePrayerTimeNotifications: boolean;
  prayerTimeBuffer: number; // minutes before prayer
  enableCulturalEvents: boolean;
  observeIslamicHolidays: boolean;
  enableRamadanMode: boolean;
  
  // Business Hours
  workingDays: string[];
  workingHours: {
    start: string;
    end: string;
  };
  lunchBreak: {
    enabled: boolean;
    start: string;
    end: string;
  };
  
  // Appointment Settings
  defaultAppointmentDuration: number; // minutes
  allowOnlineBooking: boolean;
  requirePaymentUpfront: boolean;
  sendSMSReminders: boolean;
  smsReminderTime: number; // hours before appointment
  maxAdvanceBookingDays: number;
  
  // Payment Settings
  acceptedPaymentMethods: ('cash' | 'airtel-money' | 'moov-money' | 'insurance')[];
  defaultCurrency: 'XOF';
  consultationFee: number;
  followUpDiscount: number; // percentage
  
  // System Settings
  enableOfflineMode: boolean;
  autoBackupFrequency: 'daily' | 'weekly' | 'monthly';
  dataRetentionPeriod: number; // years
  enableAuditLog: boolean;
  
  // Notification Settings
  enableSoundNotifications: boolean;
  enablePushNotifications: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  
  // Security Settings
  sessionTimeout: number; // minutes
  requirePasswordChange: boolean;
  passwordChangeFrequency: number; // days
  enableTwoFactorAuth: boolean;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  compactMode: boolean;
  showPatientPhotos: boolean;
  defaultView: 'dashboard' | 'calendar' | 'patients';
  enableKeyboardShortcuts: boolean;
  fontSize: 'small' | 'medium' | 'large';
}

interface SettingsPanelProps {
  currentLanguage: 'hausa' | 'french';
  userRole: 'doctor' | 'nurse' | 'receptionist' | 'admin';
  onSettingsChange: (settings: ClinicSettings) => void;
  onPreferencesChange: (preferences: UserPreferences) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  currentLanguage,
  userRole,
  onSettingsChange,
  onPreferencesChange
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'cultural' | 'appointments' | 'payments' | 'system' | 'preferences'>('general');
  const [settings, setSettings] = useState<ClinicSettings>({
    clinicName: 'Clinique SahaCare',
    clinicAddress: 'Avenue de l\'Indépendance, Niamey, Niger',
    clinicPhone: '+227 20 72 34 56',
    clinicEmail: 'contact@sahacare.ne',
    clinicLicense: 'CL-NE-2024-001',
    
    defaultLanguage: 'french',
    supportedLanguages: ['hausa', 'french'],
    timezone: 'Africa/Niamey',
    dateFormat: 'dd/mm/yyyy',
    
    enablePrayerTimeNotifications: true,
    prayerTimeBuffer: 15,
    enableCulturalEvents: true,
    observeIslamicHolidays: true,
    enableRamadanMode: true,
    
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    workingHours: {
      start: '08:00',
      end: '18:00'
    },
    lunchBreak: {
      enabled: true,
      start: '12:00',
      end: '13:00'
    },
    
    defaultAppointmentDuration: 30,
    allowOnlineBooking: true,
    requirePaymentUpfront: false,
    sendSMSReminders: true,
    smsReminderTime: 24,
    maxAdvanceBookingDays: 30,
    
    acceptedPaymentMethods: ['cash', 'airtel-money', 'moov-money'],
    defaultCurrency: 'XOF',
    consultationFee: 2500,
    followUpDiscount: 20,
    
    enableOfflineMode: true,
    autoBackupFrequency: 'daily',
    dataRetentionPeriod: 7,
    enableAuditLog: true,
    
    enableSoundNotifications: true,
    enablePushNotifications: true,
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '06:00'
    },
    
    sessionTimeout: 120,
    requirePasswordChange: true,
    passwordChangeFrequency: 90,
    enableTwoFactorAuth: false
  });

  const [preferences, setPreferences] = useState<UserPreferences>({
    theme: 'light',
    compactMode: false,
    showPatientPhotos: true,
    defaultView: 'dashboard',
    enableKeyboardShortcuts: true,
    fontSize: 'medium'
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const t = {
    hausa: {
      settings: 'Saiti',
      preferences: 'Zaɓuɓɓuka',
      save: 'Ajiye',
      cancel: 'Soke',
      reset: 'Mayar',
      export: 'Fito da',
      import: 'Shigo da',
      unsavedChanges: 'Canje-canje da ba a ajiye ba',
      
      // Tabs
      general: 'Gaba Ɗaya',
      cultural: 'Al\'ada',
      appointments: 'Aloku',
      payments: 'Biyan Kuɗi',
      system: 'Tsarin',
      userPreferences: 'Zaɓuɓɓukan Mai Amfani',
      
      // General Settings
      clinicInfo: 'Bayanan Asibitin',
      clinicName: 'Sunan Asibitin',
      clinicAddress: 'Adireshin Asibitin',
      clinicPhone: 'Lambar Wayar Asibitin',
      clinicEmail: 'Imel na Asibitin',
      clinicLicense: 'Lasisin Asibitin',
      
      // Localization
      localization: 'Harshe da Yanki',
      defaultLanguage: 'Harshen Asali',
      supportedLanguages: 'Harsuna da Ake Goyi Bayan',
      timezone: 'Lokacin Yanki',
      dateFormat: 'Tsarin Rana',
      
      // Cultural Settings
      culturalSettings: 'Saitunan Al\'ada',
      enablePrayerNotifications: 'Kunna Sanarwar Salla',
      prayerTimeBuffer: 'Lokacin Gargaɗi na Salla (minti)',
      enableCulturalEvents: 'Kunna Al\'adun Biki',
      observeIslamicHolidays: 'Kula da Ranakun Biki na Musulunci',
      enableRamadanMode: 'Kunna Yanayin Ramadan',
      
      // Business Hours
      businessHours: 'Awannin Aiki',
      workingDays: 'Ranakun Aiki',
      workingHours: 'Awannin Aiki',
      startTime: 'Lokacin Farawa',
      endTime: 'Lokacin Karewa',
      lunchBreak: 'Hutun Abincin Rana',
      enableLunchBreak: 'Kunna Hutun Abincin Rana',
      lunchStart: 'Farawan Hutun Rana',
      lunchEnd: 'Karewan Hutun Rana',
      
      // Appointment Settings
      appointmentSettings: 'Saitunan Aloku',
      defaultDuration: 'Tsawon Lokacin Asali (minti)',
      allowOnlineBooking: 'Bar Ajiyar Aloka ta Intanet',
      requirePaymentUpfront: 'Bukaci Biyan Kuɗi da Farko',
      sendSMSReminders: 'Aika Tunatawar SMS',
      reminderTime: 'Lokacin Tunawa (awanni kafin)',
      maxAdvanceBooking: 'Mafi Yawan Ranakun Ajiyar Gaba',
      
      // Payment Settings
      paymentSettings: 'Saitunan Biyan Kuɗi',
      acceptedMethods: 'Hanyoyin Biyan da aka Yarda',
      defaultCurrency: 'Kuɗin Asali',
      consultationFee: 'Kuɗin Dubawa',
      followUpDiscount: 'Rangwame na Bibiya (%)',
      
      // Days of week
      days: {
        monday: 'Litinin',
        tuesday: 'Talata',
        wednesday: 'Laraba',
        thursday: 'Alhamis',
        friday: 'Jumma\'a',
        saturday: 'Asabar',
        sunday: 'Lahadi'
      },
      
      // Payment methods
      paymentMethods: {
        cash: 'Tsabar Kuɗi',
        'airtel-money': 'Airtel Money',
        'moov-money': 'Moov Money',
        insurance: 'Insurance'
      },
      
      // System Settings
      systemSettings: 'Saitunan Tsarin',
      enableOfflineMode: 'Kunna Yanayin Kashe Layi',
      autoBackupFrequency: 'Mita na Ajiyar Madadin',
      dataRetentionPeriod: 'Tsawon Ajiyar Bayanai (shekaru)',
      enableAuditLog: 'Kunna Rajistar Duba',
      
      // Notification Settings
      notificationSettings: 'Saitunan Sanarwa',
      enableSoundNotifications: 'Kunna Sanarwar Sauti',
      enablePushNotifications: 'Kunna Sanarwar Turawa',
      quietHours: 'Awannin Shiru',
      enableQuietHours: 'Kunna Awannin Shiru',
      quietStart: 'Farawan Shiru',
      quietEnd: 'Karewan Shiru',
      
      // Security Settings
      securitySettings: 'Saitunan Tsaro',
      sessionTimeout: 'Lokacin Karewan Zama (minti)',
      requirePasswordChange: 'Bukaci Canjin Kalmar Sirri',
      passwordChangeFrequency: 'Mita na Canjin Kalmar Sirri (ranaku)',
      enableTwoFactorAuth: 'Kunna Tabbatarwa ta Mataki Biyu',
      
      // User Preferences
      theme: 'Jigo',
      compactMode: 'Yanayin Ɗanƙama',
      showPatientPhotos: 'Nuna Hotunan Majiyyata',
      defaultView: 'Ganin Asali',
      enableKeyboardShortcuts: 'Kunna Gajeriyar Hanyar Maballin',
      fontSize: 'Girman Rubutu',
      
      // Values
      themes: {
        light: 'Haske',
        dark: 'Duhu',
        auto: 'Mai Sarrafa Kansa'
      },
      
      fontSizes: {
        small: 'Karami',
        medium: 'Matsakaici',
        large: 'Babba'
      },
      
      views: {
        dashboard: 'Allon Bayani',
        calendar: 'Kalanda',
        patients: 'Majiyyata'
      },
      
      frequencies: {
        daily: 'Kullun',
        weekly: 'Mako-mako',
        monthly: 'Wata-wata'
      }
    },
    french: {
      settings: 'Paramètres',
      preferences: 'Préférences',
      save: 'Enregistrer',
      cancel: 'Annuler',
      reset: 'Réinitialiser',
      export: 'Exporter',
      import: 'Importer',
      unsavedChanges: 'Modifications non sauvegardées',
      
      // Tabs
      general: 'Général',
      cultural: 'Culturel',
      appointments: 'Rendez-vous',
      payments: 'Paiements',
      system: 'Système',
      userPreferences: 'Préférences utilisateur',
      
      // General Settings
      clinicInfo: 'Informations clinique',
      clinicName: 'Nom de la clinique',
      clinicAddress: 'Adresse de la clinique',
      clinicPhone: 'Téléphone de la clinique',
      clinicEmail: 'Email de la clinique',
      clinicLicense: 'Licence de la clinique',
      
      // Localization
      localization: 'Localisation',
      defaultLanguage: 'Langue par défaut',
      supportedLanguages: 'Langues supportées',
      timezone: 'Fuseau horaire',
      dateFormat: 'Format de date',
      
      // Cultural Settings
      culturalSettings: 'Paramètres culturels',
      enablePrayerNotifications: 'Activer notifications de prière',
      prayerTimeBuffer: 'Délai d\'alerte prière (minutes)',
      enableCulturalEvents: 'Activer événements culturels',
      observeIslamicHolidays: 'Observer fêtes islamiques',
      enableRamadanMode: 'Activer mode Ramadan',
      
      // Business Hours
      businessHours: 'Heures d\'ouverture',
      workingDays: 'Jours de travail',
      workingHours: 'Heures de travail',
      startTime: 'Heure de début',
      endTime: 'Heure de fin',
      lunchBreak: 'Pause déjeuner',
      enableLunchBreak: 'Activer pause déjeuner',
      lunchStart: 'Début pause déjeuner',
      lunchEnd: 'Fin pause déjeuner',
      
      // Appointment Settings
      appointmentSettings: 'Paramètres rendez-vous',
      defaultDuration: 'Durée par défaut (minutes)',
      allowOnlineBooking: 'Permettre réservation en ligne',
      requirePaymentUpfront: 'Exiger paiement d\'avance',
      sendSMSReminders: 'Envoyer rappels SMS',
      reminderTime: 'Délai de rappel (heures avant)',
      maxAdvanceBooking: 'Réservation maximum à l\'avance (jours)',
      
      // Payment Settings
      paymentSettings: 'Paramètres de paiement',
      acceptedMethods: 'Méthodes de paiement acceptées',
      defaultCurrency: 'Devise par défaut',
      consultationFee: 'Tarif consultation',
      followUpDiscount: 'Réduction suivi (%)',
      
      // Days of week
      days: {
        monday: 'Lundi',
        tuesday: 'Mardi',
        wednesday: 'Mercredi',
        thursday: 'Jeudi',
        friday: 'Vendredi',
        saturday: 'Samedi',
        sunday: 'Dimanche'
      },
      
      // Payment methods
      paymentMethods: {
        cash: 'Espèces',
        'airtel-money': 'Airtel Money',
        'moov-money': 'Moov Money',
        insurance: 'Assurance'
      },
      
      // System Settings
      systemSettings: 'Paramètres système',
      enableOfflineMode: 'Activer mode hors-ligne',
      autoBackupFrequency: 'Fréquence sauvegarde auto',
      dataRetentionPeriod: 'Période rétention données (années)',
      enableAuditLog: 'Activer journal d\'audit',
      
      // Notification Settings
      notificationSettings: 'Paramètres notifications',
      enableSoundNotifications: 'Activer notifications sonores',
      enablePushNotifications: 'Activer notifications push',
      quietHours: 'Heures silencieuses',
      enableQuietHours: 'Activer heures silencieuses',
      quietStart: 'Début heures silencieuses',
      quietEnd: 'Fin heures silencieuses',
      
      // Security Settings
      securitySettings: 'Paramètres de sécurité',
      sessionTimeout: 'Timeout de session (minutes)',
      requirePasswordChange: 'Exiger changement mot de passe',
      passwordChangeFrequency: 'Fréquence changement (jours)',
      enableTwoFactorAuth: 'Activer authentification 2FA',
      
      // User Preferences
      theme: 'Thème',
      compactMode: 'Mode compact',
      showPatientPhotos: 'Afficher photos patients',
      defaultView: 'Vue par défaut',
      enableKeyboardShortcuts: 'Activer raccourcis clavier',
      fontSize: 'Taille de police',
      
      // Values
      themes: {
        light: 'Clair',
        dark: 'Sombre',
        auto: 'Automatique'
      },
      
      fontSizes: {
        small: 'Petite',
        medium: 'Moyenne',
        large: 'Grande'
      },
      
      views: {
        dashboard: 'Tableau de bord',
        calendar: 'Calendrier',
        patients: 'Patients'
      },
      
      frequencies: {
        daily: 'Quotidienne',
        weekly: 'Hebdomadaire',
        monthly: 'Mensuelle'
      }
    }
  };

  const messages = t[currentLanguage];

  // Handle setting changes
  const handleSettingChange = <K extends keyof ClinicSettings>(
    key: K,
    value: ClinicSettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  // Handle preference changes
  const handlePreferenceChange = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  // Save all changes
  const saveChanges = () => {
    onSettingsChange(settings);
    onPreferencesChange(preferences);
    setHasUnsavedChanges(false);
  };

  // Export settings
  const exportSettings = () => {
    setIsExporting(true);
    const exportData = {
      settings,
      preferences,
      exportDate: new Date().toISOString(),
      clinicName: settings.clinicName
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `sahacare_settings_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    setTimeout(() => setIsExporting(false), 1000);
  };

  // Import settings
  const importSettings = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        if (importedData.settings) {
          setSettings(importedData.settings);
        }
        if (importedData.preferences) {
          setPreferences(importedData.preferences);
        }
        setHasUnsavedChanges(true);
        setImportFile(null);
      } catch (error) {
        alert('Error importing settings file');
      }
    };
    reader.readAsText(file);
  };

  // Check if user has permission to edit settings
  const canEditSettings = (section: string): boolean => {
    if (userRole === 'admin') return true;
    if (userRole === 'doctor' && ['cultural', 'appointments'].includes(section)) return true;
    if (section === 'preferences') return true;
    return false;
  };

  const tabConfig = [
    { id: 'general', label: messages.general, icon: '⚙️' },
    { id: 'cultural', label: messages.cultural, icon: '🌙' },
    { id: 'appointments', label: messages.appointments, icon: '📅' },
    { id: 'payments', label: messages.payments, icon: '💳' },
    { id: 'system', label: messages.system, icon: '🖥️' },
    { id: 'preferences', label: messages.userPreferences, icon: '👤' }
  ];

  return (
    <div className="settings-panel bg-white rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{messages.settings}</h2>
            {hasUnsavedChanges && (
              <p className="text-orange-600 text-sm flex items-center">
                <span className="mr-1">⚠️</span>
                {messages.unsavedChanges}
              </p>
            )}
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setImportFile(null)}
              className="text-gray-600 hover:text-gray-800 px-3 py-1 text-sm"
            >
              📤 {messages.import}
            </button>
            <button
              onClick={exportSettings}
              disabled={isExporting}
              className="text-gray-600 hover:text-gray-800 px-3 py-1 text-sm"
            >
              📥 {messages.export}
            </button>
          </div>
        </div>

        {/* File Import */}
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importSettings(file);
          }}
          className="hidden"
          id="settings-import"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-4 overflow-x-auto">
          {tabConfig.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              disabled={!canEditSettings(tab.id)}
              className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : canEditSettings(tab.id)
                  ? 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  : 'border-transparent text-gray-300 cursor-not-allowed'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            {/* Clinic Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.clinicInfo}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.clinicName}</label>
                  <input
                    type="text"
                    value={settings.clinicName}
                    onChange={(e) => handleSettingChange('clinicName', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.clinicPhone}</label>
                  <input
                    type="tel"
                    value={settings.clinicPhone}
                    onChange={(e) => handleSettingChange('clinicPhone', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.clinicAddress}</label>
                  <textarea
                    value={settings.clinicAddress}
                    onChange={(e) => handleSettingChange('clinicAddress', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20"
                    disabled={!canEditSettings('general')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.clinicEmail}</label>
                  <input
                    type="email"
                    value={settings.clinicEmail}
                    onChange={(e) => handleSettingChange('clinicEmail', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.clinicLicense}</label>
                  <input
                    type="text"
                    value={settings.clinicLicense}
                    onChange={(e) => handleSettingChange('clinicLicense', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  />
                </div>
              </div>
            </div>

            {/* Localization */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{messages.localization}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.defaultLanguage}</label>
                  <select
                    value={settings.defaultLanguage}
                    onChange={(e) => handleSettingChange('defaultLanguage', e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  >
                    <option value="french">Français</option>
                    <option value="hausa">Hausa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.timezone}</label>
                  <select
                    value={settings.timezone}
                    onChange={(e) => handleSettingChange('timezone', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  >
                    <option value="Africa/Niamey">Niger (GMT+1)</option>
                    <option value="Africa/Lagos">Lagos (GMT+1)</option>
                    <option value="UTC">UTC (GMT+0)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.dateFormat}</label>
                  <select
                    value={settings.dateFormat}
                    onChange={(e) => handleSettingChange('dateFormat', e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!canEditSettings('general')}
                  >
                    <option value="dd/mm/yyyy">DD/MM/YYYY</option>
                    <option value="mm/dd/yyyy">MM/DD/YYYY</option>
                    <option value="yyyy-mm-dd">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cultural Settings */}
        {activeTab === 'cultural' && (
          <div className="space-y-6">
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                <span className="mr-2">🌙</span>
                {messages.culturalSettings}
              </h3>
              
              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enablePrayerTimeNotifications}
                    onChange={(e) => handleSettingChange('enablePrayerTimeNotifications', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    disabled={!canEditSettings('cultural')}
                  />
                  <span className="text-gray-700">{messages.enablePrayerNotifications}</span>
                </label>

                {settings.enablePrayerTimeNotifications && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{messages.prayerTimeBuffer}</label>
                    <input
                      type="number"
                      min="5"
                      max="30"
                      value={settings.prayerTimeBuffer}
                      onChange={(e) => handleSettingChange('prayerTimeBuffer', parseInt(e.target.value))}
                      className="w-32 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={!canEditSettings('cultural')}
                    />
                  </div>
                )}

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableCulturalEvents}
                    onChange={(e) => handleSettingChange('enableCulturalEvents', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    disabled={!canEditSettings('cultural')}
                  />
                  <span className="text-gray-700">{messages.enableCulturalEvents}</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.observeIslamicHolidays}
                    onChange={(e) => handleSettingChange('observeIslamicHolidays', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    disabled={!canEditSettings('cultural')}
                  />
                  <span className="text-gray-700">{messages.observeIslamicHolidays}</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableRamadanMode}
                    onChange={(e) => handleSettingChange('enableRamadanMode', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    disabled={!canEditSettings('cultural')}
                  />
                  <span className="text-gray-700">{messages.enableRamadanMode}</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* User Preferences */}
        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                <span className="mr-2">👤</span>
                {messages.userPreferences}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.theme}</label>
                  <select
                    value={preferences.theme}
                    onChange={(e) => handlePreferenceChange('theme', e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Object.entries(messages.themes).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.fontSize}</label>
                  <select
                    value={preferences.fontSize}
                    onChange={(e) => handlePreferenceChange('fontSize', e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Object.entries(messages.fontSizes).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{messages.defaultView}</label>
                  <select
                    value={preferences.defaultView}
                    onChange={(e) => handlePreferenceChange('defaultView', e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Object.entries(messages.views).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.compactMode}
                      onChange={(e) => handlePreferenceChange('compactMode', e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    />
                    <span className="text-gray-700">{messages.compactMode}</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.showPatientPhotos}
                      onChange={(e) => handlePreferenceChange('showPatientPhotos', e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    />
                    <span className="text-gray-700">{messages.showPatientPhotos}</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.enableKeyboardShortcuts}
                      onChange={(e) => handlePreferenceChange('enableKeyboardShortcuts', e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    />
                    <span className="text-gray-700">{messages.enableKeyboardShortcuts}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {hasUnsavedChanges && (
        <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <button
            onClick={() => {
              // Reset to original values
              window.location.reload();
            }}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
          >
            {messages.cancel}
          </button>
          
          <button
            onClick={saveChanges}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {messages.save}
          </button>
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;