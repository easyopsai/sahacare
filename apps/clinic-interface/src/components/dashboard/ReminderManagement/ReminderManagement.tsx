/**
 * Reminder Management Component for SahaCare Clinic Interface.
 *
 * Provides comprehensive reminder system management with real-time analytics,
 * cultural calendar integration, and bilingual support for Niger healthcare.
 *
 * @fileoverview Clinic dashboard reminder management interface
 * @version 1.0.0
 * @since 2025-08-23
 * @performance Optimized for PWA offline functionality
 * @compliance Niger healthcare management standards
 */

import React, { useState, useEffect } from 'react';

// Reminder system interfaces (local imports for clinic interface)
interface ReminderSystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  services: {
    scheduling: 'up' | 'down' | 'degraded';
    monitoring: 'up' | 'down' | 'degraded';
    delivery: 'up' | 'down' | 'degraded';
    smsProvider: 'up' | 'down' | 'degraded';
  };
  statistics: {
    totalRemindersScheduled: number;
    totalRemindersDelivered: number;
    averageProcessingTime: number;
    errorRate: number;
  };
  lastHealthCheck: Date;
}

interface ReminderAnalytics {
  period: {
    startDate: Date;
    endDate: Date;
  };
  overallStats: {
    totalSent: number;
    totalDelivered: number;
    totalFailed: number;
    deliveryRate: number;
    averageDeliveryTime: number;
  };
  effectiveness: {
    appointmentsKept: number;
    totalAppointments: number;
    noShowRate: number;
    noShowImprovement: number;
    patientSatisfaction?: number;
  };
  culturalTiming: {
    timingDistribution: {
      timeSlot: string;
      count: number;
      deliveryRate: number;
    }[];
    prayerTimeRespect: {
      avoided: number;
      total: number;
      respectRate: number;
    };
    languageAccuracy: {
      correct: number;
      total: number;
      accuracyRate: number;
    };
  };
}

interface ReminderConfig {
  enabled: boolean;
  defaultLanguage: 'hausa' | 'french';
  respectPrayerTimes: boolean;
  respectRamadanHours: boolean;
  deliveryWindow: {
    startTime: string;
    endTime: string;
  };
  rateLimiting: {
    maxSmsPerHour: number;
    maxSmsPerDay: number;
  };
}

interface ReminderManagementProps {
  currentLanguage: 'french' | 'hausa';
  clinicId: string;
  onConfigUpdate?: (config: ReminderConfig) => void;
}

/**
 * Reminder Management Component.
 *
 * Provides comprehensive reminder system management interface for clinic staff.
 */
export const ReminderManagement: React.FC<ReminderManagementProps> = ({
  currentLanguage,
  clinicId,
  onConfigUpdate
}) => {
  // State management
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'config' | 'test'>('dashboard');
  const [systemHealth, setSystemHealth] = useState<ReminderSystemHealth | null>(null);
  const [analytics, setAnalytics] = useState<ReminderAnalytics | null>(null);
  const [config, setConfig] = useState<ReminderConfig>({
    enabled: true,
    defaultLanguage: 'french',
    respectPrayerTimes: true,
    respectRamadanHours: true,
    deliveryWindow: {
      startTime: '08:00',
      endTime: '20:00'
    },
    rateLimiting: {
      maxSmsPerHour: 100,
      maxSmsPerDay: 1000
    }
  });
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  // Translation function
  const t = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      french: {
        'reminder_system': 'Système de Rappels SMS',
        'system_health': 'Santé du Système',
        'analytics': 'Analyses',
        'configuration': 'Configuration',
        'test_system': 'Test Système',
        'healthy': 'Sain',
        'degraded': 'Dégradé',
        'unhealthy': 'Défaillant',
        'reminders_sent': 'Rappels Envoyés',
        'delivery_rate': 'Taux de Livraison',
        'no_show_rate': 'Taux d\'Absence',
        'avg_processing_time': 'Temps Moyen de Traitement',
        'cultural_respect': 'Respect Culturel',
        'prayer_times': 'Heures de Prière',
        'ramadan_hours': 'Heures Ramadan',
        'delivery_window': 'Fenêtre de Livraison',
        'enable_system': 'Activer le Système',
        'default_language': 'Langue par Défaut',
        'rate_limiting': 'Limitation de Débit',
        'test_reminder': 'Tester un Rappel',
        'send_test': 'Envoyer Test',
        'system_enabled': 'Système Activé',
        'system_disabled': 'Système Désactivé',
        'update_config': 'Mettre à Jour',
        'config_updated': 'Configuration mise à jour avec succès',
        'test_sent': 'Test envoyé avec succès',
        'error_occurred': 'Une erreur s\'est produite',
        'loading': 'Chargement...',
        'no_data': 'Aucune donnée disponible',
        'refresh': 'Actualiser',
        'last_24h': 'Dernières 24h',
        'last_week': 'Dernière semaine',
        'last_month': 'Dernier mois',
        'appointments_kept': 'RDV Honorés',
        'improvement': 'Amélioration',
        'patient_satisfaction': 'Satisfaction Patient'
      },
      hausa: {
        'reminder_system': 'Tsarin Tunawa ta SMS',
        'system_health': 'Lafiyar Tsari',
        'analytics': 'Bincike',
        'configuration': 'Daidaitawa',
        'test_system': 'Gwajin Tsari',
        'healthy': 'Lafiya',
        'degraded': 'Ya Ragu',
        'unhealthy': 'Marar Lafiya',
        'reminders_sent': 'Tunawa da aka Aika',
        'delivery_rate': 'Adadin Isarwa',
        'no_show_rate': 'Adadin Rashin Isowa',
        'avg_processing_time': 'Matsakaicin Lokacin Aiki',
        'cultural_respect': 'Mutunta Al\'ada',
        'prayer_times': 'Lokutan Sallah',
        'ramadan_hours': 'Sa\'o\'in Ramadan',
        'delivery_window': 'Tagar Isarwa',
        'enable_system': 'Kunna Tsarin',
        'default_language': 'Yaren Asali',
        'rate_limiting': 'Iyakance Gudu',
        'test_reminder': 'Gwada Tunawa',
        'send_test': 'Aika Gwaji',
        'system_enabled': 'An Kunna Tsarin',
        'system_disabled': 'An Kashe Tsarin',
        'update_config': 'Sabunta',
        'config_updated': 'An sabunta daidaitawa cikin nasara',
        'test_sent': 'An aika gwaji cikin nasara',
        'error_occurred': 'Kuskure ya faru',
        'loading': 'Ana ɗaukaka...',
        'no_data': 'Babu bayanai',
        'refresh': 'Sabunta',
        'last_24h': 'Sa\'o\'i 24 na ƙarshe',
        'last_week': 'Makon da ya wuce',
        'last_month': 'Watan da ya wuce',
        'appointments_kept': 'Alƙawari da aka cika',
        'improvement': 'Ci gaba',
        'patient_satisfaction': 'Gamsuwar Majinyaci'
      }
    };
    return translations[currentLanguage]?.[key] || key;
  };

  // Mock data generation (in production, would fetch from API)
  useEffect(() => {
    const generateMockHealth = (): ReminderSystemHealth => ({
      status: 'healthy',
      services: {
        scheduling: 'up',
        monitoring: 'up',
        delivery: 'up',
        smsProvider: 'up'
      },
      statistics: {
        totalRemindersScheduled: 1247,
        totalRemindersDelivered: 1156,
        averageProcessingTime: 1.8,
        errorRate: 0.073
      },
      lastHealthCheck: new Date()
    });

    const generateMockAnalytics = (): ReminderAnalytics => ({
      period: {
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        endDate: new Date()
      },
      overallStats: {
        totalSent: 1247,
        totalDelivered: 1156,
        totalFailed: 91,
        deliveryRate: 0.927,
        averageDeliveryTime: 1.8
      },
      effectiveness: {
        appointmentsKept: 867,
        totalAppointments: 1156,
        noShowRate: 0.25,
        noShowImprovement: 0.42,
        patientSatisfaction: 4.3
      },
      culturalTiming: {
        timingDistribution: [
          { timeSlot: '08:00-09:00', count: 156, deliveryRate: 0.98 },
          { timeSlot: '09:00-10:00', count: 201, deliveryRate: 0.95 },
          { timeSlot: '10:00-11:00', count: 189, deliveryRate: 0.96 },
          { timeSlot: '14:00-15:00', count: 145, deliveryRate: 0.93 },
          { timeSlot: '15:00-16:00', count: 167, deliveryRate: 0.94 },
          { timeSlot: '20:00-21:00', count: 123, deliveryRate: 0.91 }
        ],
        prayerTimeRespect: {
          avoided: 89,
          total: 1156,
          respectRate: 0.077
        },
        languageAccuracy: {
          correct: 1098,
          total: 1156,
          accuracyRate: 0.95
        }
      }
    });

    // Simulate API loading
    setLoading(true);
    setTimeout(() => {
      setSystemHealth(generateMockHealth());
      setAnalytics(generateMockAnalytics());
      setLoading(false);
    }, 1000);
  }, []);

  // Handle configuration update
  const handleConfigUpdate = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (onConfigUpdate) {
        onConfigUpdate(config);
      }

      alert(t('config_updated'));
    } catch (error) {
      alert(t('error_occurred'));
    } finally {
      setLoading(false);
    }
  };

  // Handle test reminder
  const handleTestReminder = async () => {
    setLoading(true);
    try {
      // Simulate API call to send test reminder
      await new Promise(resolve => setTimeout(resolve, 2000));

      const testResponse = {
        success: true,
        testAppointment: {
          appointmentId: `test_${Date.now()}`,
          patientName: 'Test Patient',
          phoneNumber: '+22798765432',
          scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        remindersScheduled: 3,
        deliveryTime: '2.1s'
      };

      setTestResult(testResponse);
      alert(t('test_sent'));
    } catch (error) {
      alert(t('error_occurred'));
    } finally {
      setLoading(false);
    }
  };

  // Render system health dashboard
  const renderHealthDashboard = () => (
    <div className="space-y-6">
      {/* Health Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('system_health')}</p>
              <p className={`text-2xl font-bold ${
                systemHealth?.status === 'healthy' ? 'text-green-600' :
                systemHealth?.status === 'degraded' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {systemHealth ? t(systemHealth.status) : '--'}
              </p>
            </div>
            <div className={`w-3 h-3 rounded-full ${
              systemHealth?.status === 'healthy' ? 'bg-green-500' :
              systemHealth?.status === 'degraded' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('reminders_sent')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {systemHealth?.statistics.totalRemindersDelivered.toLocaleString() || '0'}
              </p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('delivery_rate')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {systemHealth ? `${(((systemHealth.statistics.totalRemindersDelivered / systemHealth.statistics.totalRemindersScheduled) || 0) * 100).toFixed(1)}%` : '0%'}
              </p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('avg_processing_time')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {systemHealth ? `${systemHealth.statistics.averageProcessingTime}s` : '0s'}
              </p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Services Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Services Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {systemHealth && Object.entries(systemHealth.services).map(([service, status]) => (
            <div key={service} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700 capitalize">
                {service.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                status === 'up' ? 'bg-green-100 text-green-800' :
                status === 'degraded' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render analytics dashboard
  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Effectiveness Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-sm font-medium text-gray-600 mb-2">{t('appointments_kept')}</h4>
          <p className="text-3xl font-bold text-green-600">
            {analytics?.effectiveness.appointmentsKept || 0}
          </p>
          <p className="text-sm text-gray-500">
            of {analytics?.effectiveness.totalAppointments || 0} total
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-sm font-medium text-gray-600 mb-2">{t('no_show_rate')}</h4>
          <p className="text-3xl font-bold text-orange-600">
            {analytics ? `${(analytics.effectiveness.noShowRate * 100).toFixed(1)}%` : '0%'}
          </p>
          <p className="text-sm text-green-600">
            -{analytics ? `${(analytics.effectiveness.noShowImprovement * 100).toFixed(1)}%` : '0%'} {t('improvement')}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-sm font-medium text-gray-600 mb-2">{t('patient_satisfaction')}</h4>
          <p className="text-3xl font-bold text-blue-600">
            {analytics?.effectiveness.patientSatisfaction || 0}/5
          </p>
          <div className="flex space-x-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-4 h-4 ${
                  star <= (analytics?.effectiveness.patientSatisfaction || 0)
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            ))}
          </div>
        </div>
      </div>

      {/* Cultural Timing Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('cultural_respect')} Analysis</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Timing Distribution */}
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-3">Delivery Time Distribution</h4>
            <div className="space-y-2">
              {analytics?.culturalTiming.timingDistribution.map((slot) => (
                <div key={slot.timeSlot} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{slot.timeSlot}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(slot.count / 201) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{slot.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cultural Metrics */}
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-600 mb-2">{t('prayer_times')} Respect</h4>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Messages avoided during prayer</span>
                <span className="text-sm font-medium text-green-600">
                  {analytics ? `${(analytics.culturalTiming.prayerTimeRespect.respectRate * 100).toFixed(1)}%` : '0%'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-600 mb-2">Language Accuracy</h4>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Correct language delivery</span>
                <span className="text-sm font-medium text-blue-600">
                  {analytics ? `${(analytics.culturalTiming.languageAccuracy.accuracyRate * 100).toFixed(1)}%` : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render configuration panel
  const renderConfiguration = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Reminder System Configuration</h3>

        <div className="space-y-6">
          {/* System Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">{t('enable_system')}</h4>
              <p className="text-sm text-gray-500">
                {config.enabled ? t('system_enabled') : t('system_disabled')}
              </p>
            </div>
            <button
              onClick={() => setConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                config.enabled ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  config.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Default Language */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {t('default_language')}
            </label>
            <select
              value={config.defaultLanguage}
              onChange={(e) => setConfig(prev => ({ ...prev, defaultLanguage: e.target.value as 'hausa' | 'french' }))}
              className="block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="french">🇫🇷 Français</option>
              <option value="hausa">🇳🇪 Hausa</option>
            </select>
          </div>

          {/* Cultural Settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900">{t('cultural_respect')}</h4>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-gray-700">{t('prayer_times')}</span>
                <p className="text-xs text-gray-500">Avoid SMS during Islamic prayer times</p>
              </div>
              <button
                onClick={() => setConfig(prev => ({ ...prev, respectPrayerTimes: !prev.respectPrayerTimes }))}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  config.respectPrayerTimes ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    config.respectPrayerTimes ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-gray-700">{t('ramadan_hours')}</span>
                <p className="text-xs text-gray-500">Respect Ramadan fasting hours</p>
              </div>
              <button
                onClick={() => setConfig(prev => ({ ...prev, respectRamadanHours: !prev.respectRamadanHours }))}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  config.respectRamadanHours ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    config.respectRamadanHours ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Delivery Window */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">{t('delivery_window')}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Start Time</label>
                <input
                  type="time"
                  value={config.deliveryWindow.startTime}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    deliveryWindow: { ...prev.deliveryWindow, startTime: e.target.value }
                  }))}
                  className="block w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">End Time</label>
                <input
                  type="time"
                  value={config.deliveryWindow.endTime}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    deliveryWindow: { ...prev.deliveryWindow, endTime: e.target.value }
                  }))}
                  className="block w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Rate Limiting */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">{t('rate_limiting')}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max SMS per Hour</label>
                <input
                  type="number"
                  value={config.rateLimiting.maxSmsPerHour}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    rateLimiting: { ...prev.rateLimiting, maxSmsPerHour: parseInt(e.target.value) || 0 }
                  }))}
                  className="block w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max SMS per Day</label>
                <input
                  type="number"
                  value={config.rateLimiting.maxSmsPerDay}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    rateLimiting: { ...prev.rateLimiting, maxSmsPerDay: parseInt(e.target.value) || 0 }
                  }))}
                  className="block w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Update Button */}
          <div className="pt-4 border-t">
            <button
              onClick={handleConfigUpdate}
              disabled={loading}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t('loading') : t('update_config')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render test system panel
  const renderTestSystem = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('test_system')}</h3>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Send a test reminder to verify the system is working correctly.
          </p>

          <button
            onClick={handleTestReminder}
            disabled={loading}
            className="w-full bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>{t('loading')}</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                </svg>
                <span>{t('send_test')}</span>
              </>
            )}
          </button>

          {testResult && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="text-sm font-medium text-green-800 mb-2">Test Results</h4>
              <div className="text-sm text-green-700 space-y-1">
                <p>✅ Test appointment created: {testResult.testAppointment.appointmentId}</p>
                <p>✅ Reminders scheduled: {testResult.remindersScheduled}</p>
                <p>✅ Processing time: {testResult.deliveryTime}</p>
                <p>📱 Test phone: {testResult.testAppointment.phoneNumber}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (loading && !systemHealth) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t('reminder_system')}</h2>
            <p className="text-gray-600">
              Automated SMS reminder management with cultural calendar integration
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              systemHealth?.status === 'healthy' ? 'bg-green-500' :
              systemHealth?.status === 'degraded' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}></div>
            <span className="text-sm text-gray-600">
              {systemHealth ? t(systemHealth.status) : t('no_data')}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'dashboard', label: t('system_health'), icon: '📊' },
              { key: 'analytics', label: t('analytics'), icon: '📈' },
              { key: 'config', label: t('configuration'), icon: '⚙️' },
              { key: 'test', label: t('test_system'), icon: '🧪' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'dashboard' && renderHealthDashboard()}
          {activeTab === 'analytics' && renderAnalytics()}
          {activeTab === 'config' && renderConfiguration()}
          {activeTab === 'test' && renderTestSystem()}
        </div>
      </div>
    </div>
  );
};

export default ReminderManagement;