import React, { useState, useEffect } from 'react';
import type { UserRole } from '@sahacare/shared-types';
import { calculatePrayerTimes } from '../utils/islamicCalendar';
import { getCulturalEventInfo } from '../utils/nigerHolidays';

interface Notification {
  id: string;
  type: 'appointment' | 'payment' | 'prayer' | 'cultural' | 'medical' | 'system' | 'emergency';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionRequired: boolean;
  relatedPatient?: {
    id: string;
    name: string;
    phone: string;
  };
  relatedAppointment?: {
    id: string;
    date: string;
    time: string;
  };
  actions?: Array<{
    label: string;
    action: string;
    style: 'primary' | 'secondary' | 'danger';
  }>;
  expiresAt?: string;
}

interface NotificationCenterProps {
  currentLanguage: 'hausa' | 'french';
  userRole: UserRole;
  onNotificationAction: (notificationId: string, action: string) => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({
  currentLanguage,
  userRole,
  onNotificationAction,
  isMinimized = false,
  onToggleMinimize
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'high' | 'today'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [prayerRemindersEnabled, setPrayerRemindersEnabled] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const t = {
    hausa: {
      notificationCenter: 'Cibiyar Sanarwa',
      notifications: 'Sanarwori',
      markAllRead: 'Yi Alama da Duk an Karanta',
      clearAll: 'Share Duka',
      filter: 'Tace',
      settings: 'Saiti',
      soundEnabled: 'Kunna Sauti',
      prayerReminders: 'Tunatar da Salla',
      
      // Filters
      all: 'Duka',
      unread: 'Ba a karanta ba',
      high: 'Muhimmi',
      today: 'Yau',
      
      // Notification types
      types: {
        appointment: 'Aloka',
        payment: 'Biyan Kuɗi',
        prayer: 'Lokacin Salla',
        cultural: 'Al\'ada',
        medical: 'Likitanci',
        system: 'Tsarin',
        emergency: 'Gaggawa'
      },
      
      // Priority levels
      priority: {
        low: 'Kaɗan',
        medium: 'Matsakaici',
        high: 'Da yawa',
        urgent: 'Gaggawa'
      },
      
      // Time formats
      timeAgo: {
        now: 'Yanzu',
        minuteAgo: 'minti 1 da suka wuce',
        minutesAgo: 'mintuna {count} da suka wuce',
        hourAgo: 'awa 1 da ta wuce',
        hoursAgo: 'awanni {count} da suka wuce',
        dayAgo: 'jiya',
        daysAgo: 'ranaku {count} da suka wuce'
      },
      
      // Actions
      actions: {
        confirm: 'Tabbatar',
        reschedule: 'Sake Shirya',
        cancel: 'Soke',
        view: 'Duba',
        call: 'Kira',
        sms: 'Aika SMS',
        dismiss: 'Watsa',
        snooze: 'Barkatai',
        markRead: 'Yi Alama da An Karanta'
      },
      
      // Common messages
      noNotifications: 'Babu sanarwori',
      emergencyAlert: 'Faɗakarwar Gaggawa',
      prayerTimeAlert: 'Lokacin Salla Ya Kusa',
      appointmentReminder: 'Tunatar da Aloka',
      paymentDue: 'Lokacin Biyan Kuɗi',
      systemMaintenance: 'Gyaran Tsarin',
      
      // Prayer times
      prayerNames: {
        fajr: 'Alfajir',
        dhuhr: 'Azuhar',
        asr: 'Yammanci',
        maghrib: 'Magarib',
        isha: 'Isha'
      }
    },
    french: {
      notificationCenter: 'Centre de Notifications',
      notifications: 'Notifications',
      markAllRead: 'Tout marquer lu',
      clearAll: 'Tout effacer',
      filter: 'Filtrer',
      settings: 'Paramètres',
      soundEnabled: 'Son activé',
      prayerReminders: 'Rappels de prière',
      
      // Filters
      all: 'Toutes',
      unread: 'Non lues',
      high: 'Importantes',
      today: 'Aujourd\'hui',
      
      // Notification types
      types: {
        appointment: 'Rendez-vous',
        payment: 'Paiement',
        prayer: 'Prière',
        cultural: 'Culturel',
        medical: 'Médical',
        system: 'Système',
        emergency: 'Urgence'
      },
      
      // Priority levels
      priority: {
        low: 'Faible',
        medium: 'Moyen',
        high: 'Élevé',
        urgent: 'Urgent'
      },
      
      // Time formats
      timeAgo: {
        now: 'Maintenant',
        minuteAgo: 'Il y a 1 minute',
        minutesAgo: 'Il y a {count} minutes',
        hourAgo: 'Il y a 1 heure',
        hoursAgo: 'Il y a {count} heures',
        dayAgo: 'Hier',
        daysAgo: 'Il y a {count} jours'
      },
      
      // Actions
      actions: {
        confirm: 'Confirmer',
        reschedule: 'Reprogrammer',
        cancel: 'Annuler',
        view: 'Voir',
        call: 'Appeler',
        sms: 'Envoyer SMS',
        dismiss: 'Ignorer',
        snooze: 'Reporter',
        markRead: 'Marquer lu'
      },
      
      // Common messages
      noNotifications: 'Aucune notification',
      emergencyAlert: 'Alerte d\'urgence',
      prayerTimeAlert: 'Heure de prière proche',
      appointmentReminder: 'Rappel de rendez-vous',
      paymentDue: 'Paiement dû',
      systemMaintenance: 'Maintenance système',
      
      // Prayer times
      prayerNames: {
        fajr: 'Fajr',
        dhuhr: 'Dhuhr',
        asr: 'Asr',
        maghrib: 'Maghrib',
        isha: 'Isha'
      }
    }
  };

  const messages = t[currentLanguage];

  // Generate mock notifications with Niger-specific content
  useEffect(() => {
    const today = new Date();
    const prayerTimes = calculatePrayerTimes(today, 'niamey');
    const culturalEvents = getCulturalEventInfo(today, currentLanguage);

    const mockNotifications: Notification[] = [
      // Prayer time notification
      {
        id: '1',
        type: 'prayer',
        priority: 'medium',
        title: messages.prayerTimeAlert,
        message: currentLanguage === 'hausa' 
          ? `Azuhar za ta fara cikin minti 15. Shirya don salla.`
          : `Dhuhr commence dans 15 minutes. Préparez-vous pour la prière.`,
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: true,
        actions: [
          { label: messages.actions.dismiss, action: 'dismiss', style: 'secondary' },
          { label: messages.actions.snooze, action: 'snooze', style: 'primary' }
        ]
      },

      // Appointment reminder
      {
        id: '2',
        type: 'appointment',
        priority: 'high',
        title: messages.appointmentReminder,
        message: currentLanguage === 'hausa'
          ? 'Aisha Mamman tana da aloka gobe da safe 9:00. Tuna ya kira ta.'
          : 'Aisha Mamman a un RDV demain à 9h00. Rappel d\'appel.',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: true,
        relatedPatient: {
          id: 'PAT001',
          name: 'Aisha Mamman',
          phone: '+227 90 12 34 56'
        },
        relatedAppointment: {
          id: 'APT001',
          date: '2025-08-24',
          time: '09:00'
        },
        actions: [
          { label: messages.actions.call, action: 'call_patient', style: 'primary' },
          { label: messages.actions.sms, action: 'send_sms', style: 'secondary' },
          { label: messages.actions.view, action: 'view_appointment', style: 'secondary' }
        ]
      },

      // Payment overdue
      {
        id: '3',
        type: 'payment',
        priority: 'urgent',
        title: messages.paymentDue,
        message: currentLanguage === 'hausa'
          ? 'Ibrahim Souley bai biya kuɗin alkwali ba. 2,500 XOF.'
          : 'Ibrahim Souley n\'a pas payé sa consultation. 2,500 XOF.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: true,
        relatedPatient: {
          id: 'PAT002',
          name: 'Ibrahim Souley',
          phone: '+227 93 45 67 89'
        },
        actions: [
          { label: messages.actions.call, action: 'call_patient', style: 'primary' },
          { label: messages.actions.view, action: 'view_payment', style: 'secondary' }
        ]
      },

      // Cultural event notification
      ...(culturalEvents.hasEvent ? [{
        id: '4',
        type: 'cultural' as const,
        priority: 'low' as const,
        title: messages.types.cultural,
        message: `${culturalEvents.eventName}: ${culturalEvents.impact}`,
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        isRead: true,
        actionRequired: false,
        actions: [
          { label: messages.actions.dismiss, action: 'dismiss', style: 'secondary' as const }
        ]
      }] : []),

      // System maintenance
      {
        id: '5',
        type: 'system',
        priority: 'medium',
        title: messages.systemMaintenance,
        message: currentLanguage === 'hausa'
          ? 'Tsarin za a gyara shi dare da safe 2:00-4:00. Shirin za a rufe.'
          : 'Maintenance système prévue entre 2h00-4h00. L\'application sera fermée.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: false,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      },

      // Medical alert
      {
        id: '6',
        type: 'medical',
        priority: 'high',
        title: currentLanguage === 'hausa' ? 'Faɗakarwar Likitanci' : 'Alerte Médicale',
        message: currentLanguage === 'hausa'
          ? 'Fatima Abdou tana da allergy ga Penicillin. Tuna kafin ba da magani.'
          : 'Fatima Abdou a une allergie à la Pénicilline. Attention lors de la prescription.',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: true,
        relatedPatient: {
          id: 'PAT003',
          name: 'Fatima Abdou',
          phone: '+227 96 78 90 12'
        },
        actions: [
          { label: messages.actions.view, action: 'view_medical_record', style: 'primary' as const },
          { label: messages.actions.markRead, action: 'mark_read', style: 'secondary' as const }
        ]
      },

      // Emergency notification
      {
        id: '7',
        type: 'emergency',
        priority: 'urgent',
        title: messages.emergencyAlert,
        message: currentLanguage === 'hausa'
          ? 'Majiyyaci ya zo da gaggawa. Dr. Aisha Mamman ake bukata nan take.'
          : 'Patient en urgence arrivé. Dr. Aisha Mamman demandée immédiatement.',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        isRead: false,
        actionRequired: true,
        actions: [
          { label: messages.actions.view, action: 'view_emergency', style: 'danger' as const }
        ]
      }
    ];

    setNotifications(mockNotifications);
  }, [currentLanguage]);

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.isRead;
      case 'high':
        return notification.priority === 'high' || notification.priority === 'urgent';
      case 'today':
        const today = new Date();
        const notificationDate = new Date(notification.timestamp);
        return notificationDate.toDateString() === today.toDateString();
      default:
        return true;
    }
  }).sort((a, b) => {
    // Sort by priority first, then by timestamp
    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  // Calculate time ago
  const getTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return messages.timeAgo.now;
    if (diffMinutes === 1) return messages.timeAgo.minuteAgo;
    if (diffMinutes < 60) return messages.timeAgo.minutesAgo.replace('{count}', diffMinutes.toString());
    if (diffHours === 1) return messages.timeAgo.hourAgo;
    if (diffHours < 24) return messages.timeAgo.hoursAgo.replace('{count}', diffHours.toString());
    if (diffDays === 1) return messages.timeAgo.dayAgo;
    return messages.timeAgo.daysAgo.replace('{count}', diffDays.toString());
  };

  // Get notification icon
  const getNotificationIcon = (type: string, priority: string): string => {
    if (priority === 'urgent') return '🚨';
    
    const icons = {
      appointment: '📅',
      payment: '💳',
      prayer: '🕌',
      cultural: '🎊',
      medical: '⚕️',
      system: '⚙️',
      emergency: '🚨'
    };
    
    return icons[type as keyof typeof icons] || '📢';
  };

  // Get priority color
  const getPriorityColor = (priority: string): string => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  // Handle notification action
  const handleNotificationAction = (notification: Notification, action: string) => {
    if (action === 'mark_read') {
      setNotifications(prev => prev.map(n => 
        n.id === notification.id ? { ...n, isRead: true } : n
      ));
    }
    
    onNotificationAction(notification.id, action);
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isMinimized) {
    return (
      <div className="fixed top-4 right-4 z-40">
        <button
          onClick={onToggleMinimize}
          className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors"
        >
          <span className="text-lg">🔔</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="notification-center bg-white rounded-lg shadow-lg max-w-md w-full max-h-[80vh] overflow-hidden">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold">{messages.notificationCenter}</h2>
            <p className="text-blue-100 text-sm">
              {unreadCount > 0 
                ? `${unreadCount} ${currentLanguage === 'hausa' ? 'ba a karanta ba' : 'non lues'}`
                : currentLanguage === 'hausa' ? 'Duk an karanta' : 'Toutes lues'
              }
            </p>
          </div>
          
          {onToggleMinimize && (
            <button
              onClick={onToggleMinimize}
              className="text-white hover:text-blue-200"
            >
              ×
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mt-3 space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="bg-blue-500 text-white text-sm rounded px-2 py-1 border-none"
          >
            <option value="all">{messages.all}</option>
            <option value="unread">{messages.unread}</option>
            <option value="high">{messages.high}</option>
            <option value="today">{messages.today}</option>
          </select>

          <div className="flex space-x-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-blue-100 hover:text-white text-sm px-2 py-1 rounded hover:bg-blue-500"
              >
                ✓
              </button>
            )}
            <button
              onClick={clearAllNotifications}
              className="text-blue-100 hover:text-white text-sm px-2 py-1 rounded hover:bg-blue-500"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto max-h-[60vh]">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🔔</div>
            <p>{messages.noNotifications}</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                  !notification.isRead ? 'bg-blue-50' : ''
                }`}
                onClick={() => setSelectedNotification(notification)}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <span className="text-lg">{getNotificationIcon(notification.type, notification.priority)}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`text-sm font-medium truncate ${
                        !notification.isRead ? 'text-gray-900' : 'text-gray-600'
                      }`}>
                        {notification.title}
                      </h4>
                      
                      <div className="flex items-center space-x-1 ml-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(notification.priority)}`}>
                          {messages.priority[notification.priority]}
                        </span>
                        {!notification.isRead && (
                          <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        )}
                      </div>
                    </div>

                    <p className={`text-sm mb-2 line-clamp-2 ${
                      !notification.isRead ? 'text-gray-700' : 'text-gray-500'
                    }`}>
                      {notification.message}
                    </p>

                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">
                        {getTimeAgo(notification.timestamp)}
                      </span>

                      {notification.relatedPatient && (
                        <span className="text-xs text-blue-600">
                          👤 {notification.relatedPatient.name}
                        </span>
                      )}
                    </div>

                    {notification.actions && notification.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {notification.actions.map((action, index) => (
                          <button
                            key={index}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNotificationAction(notification, action.action);
                            }}
                            className={`text-xs px-2 py-1 rounded transition-colors ${
                              action.style === 'primary' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                              action.style === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' :
                              'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settings Footer */}
      <div className="bg-gray-50 p-3 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="w-3 h-3 mr-1"
              />
              <span className="text-gray-600">{messages.soundEnabled}</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={prayerRemindersEnabled}
                onChange={(e) => setPrayerRemindersEnabled(e.target.checked)}
                className="w-3 h-3 mr-1"
              />
              <span className="text-gray-600">{messages.prayerReminders}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Selected Notification Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-4">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getNotificationIcon(selectedNotification.type, selectedNotification.priority)}</span>
                  <h3 className="text-lg font-semibold">{selectedNotification.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-gray-700">{selectedNotification.message}</p>
                
                <div className="text-sm text-gray-500">
                  <p><strong>{currentLanguage === 'hausa' ? 'Lokaci:' : 'Heure:'}</strong> {getTimeAgo(selectedNotification.timestamp)}</p>
                  <p><strong>{currentLanguage === 'hausa' ? 'Muhimmanci:' : 'Priorité:'}</strong> {messages.priority[selectedNotification.priority]}</p>
                </div>

                {selectedNotification.relatedPatient && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="font-medium text-blue-800">
                      👤 {selectedNotification.relatedPatient.name}
                    </p>
                    <p className="text-blue-600 text-sm">
                      📞 {selectedNotification.relatedPatient.phone}
                    </p>
                  </div>
                )}

                {selectedNotification.relatedAppointment && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="font-medium text-green-800">
                      📅 {selectedNotification.relatedAppointment.date} {selectedNotification.relatedAppointment.time}
                    </p>
                  </div>
                )}
              </div>

              {selectedNotification.actions && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {selectedNotification.actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        handleNotificationAction(selectedNotification, action.action);
                        setSelectedNotification(null);
                      }}
                      className={`px-4 py-2 rounded transition-colors ${
                        action.style === 'primary' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                        action.style === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' :
                        'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;