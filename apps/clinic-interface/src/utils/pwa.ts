// PWA utilities for SahaCare Niger Healthcare System
// Optimized for 2G networks and offline functionality

interface PWAInstallPrompt {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  vibrate?: number[];
  data?: any;
  tag?: string;
  requireInteraction?: boolean;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

class PWAManager {
  private deferredPrompt: PWAInstallPrompt | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private isOnline = navigator.onLine;
  private offlineCallbacks: (() => void)[] = [];
  private onlineCallbacks: (() => void)[] = [];

  constructor() {
    this.initializePWA();
    this.setupNetworkListeners();
    this.setupInstallPromptListener();
  }

  // Initialize PWA features
  async initializePWA(): Promise<void> {
    try {
      // Register service worker
      await this.registerServiceWorker();
      
      // Request notification permission
      await this.requestNotificationPermission();
      
      // Setup background sync
      this.setupBackgroundSync();
      
      console.log('✅ PWA initialized successfully for Niger healthcare');
    } catch (error) {
      console.error('❌ PWA initialization failed:', error);
    }
  }

  // Service Worker registration
  async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });
        
        this.swRegistration = registration;
        
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New update available
                this.notifyUpdate();
              }
            });
          }
        });

        // Handle service worker messages
        navigator.serviceWorker.addEventListener('message', (event) => {
          this.handleServiceWorkerMessage(event.data);
        });

        console.log('✅ Service Worker registered for Niger 2G optimization');
        
        // Check for updates every hour
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000);
        
      } catch (error) {
        console.error('❌ Service Worker registration failed:', error);
      }
    }
  }

  // Network status management
  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      console.log('🌐 Niger network connection restored');
      this.isOnline = true;
      this.onlineCallbacks.forEach(callback => callback());
      this.syncOfflineActions();
      this.showConnectionToast('Connexion réseau rétablie', 'success');
    });

    window.addEventListener('offline', () => {
      console.log('📵 Niger network connection lost - entering offline mode');
      this.isOnline = false;
      this.offlineCallbacks.forEach(callback => callback());
      this.showConnectionToast('Mode hors ligne activé', 'warning');
    });
  }

  // Install prompt handling
  private setupInstallPromptListener(): void {
    window.addEventListener('beforeinstallprompt', (event) => {
      // Prevent default mini-infobar
      event.preventDefault();
      this.deferredPrompt = event as any;
      console.log('📱 PWA install prompt available');
      
      // Show custom install button after 30 seconds
      setTimeout(() => {
        this.showInstallPrompt();
      }, 30000);
    });

    window.addEventListener('appinstalled', () => {
      console.log('✅ SahaCare PWA installed successfully');
      this.deferredPrompt = null;
      this.showNotification({
        title: 'SahaCare installé!',
        body: 'Application disponible hors ligne pour les soins au Niger',
        icon: '/icon-192.png',
        tag: 'app-installed'
      });
    });
  }

  // PWA Installation
  async installPWA(): Promise<boolean> {
    if (!this.deferredPrompt) {
      console.warn('⚠️ No install prompt available');
      return false;
    }

    try {
      await this.deferredPrompt.prompt();
      const choice = await this.deferredPrompt.userChoice;
      
      this.deferredPrompt = null;
      
      return choice.outcome === 'accepted';
    } catch (error) {
      console.error('❌ PWA installation failed:', error);
      return false;
    }
  }

  // Show install prompt UI
  private showInstallPrompt(): void {
    if (!this.deferredPrompt) return;

    const installBanner = document.createElement('div');
    installBanner.className = 'pwa-install-banner';
    installBanner.innerHTML = `
      <div style="
        position: fixed; 
        top: 0; 
        left: 0; 
        right: 0; 
        background: #2563eb; 
        color: white; 
        padding: 12px 16px; 
        display: flex; 
        align-items: center; 
        justify-content: space-between; 
        z-index: 1000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      ">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 20px;">🇳🇪</span>
          <div>
            <div style="font-weight: bold;">Installer SahaCare</div>
            <div style="font-size: 12px; opacity: 0.9;">Accès hors ligne pour les soins au Niger</div>
          </div>
        </div>
        <div>
          <button id="pwa-install-btn" style="
            background: white; 
            color: #2563eb; 
            border: none; 
            padding: 8px 16px; 
            border-radius: 6px; 
            font-weight: bold; 
            margin-right: 8px;
            cursor: pointer;
          ">Installer</button>
          <button id="pwa-dismiss-btn" style="
            background: transparent; 
            color: white; 
            border: 1px solid white; 
            padding: 8px 12px; 
            border-radius: 6px;
            cursor: pointer;
          ">×</button>
        </div>
      </div>
    `;

    document.body.appendChild(installBanner);

    // Handle install button
    installBanner.querySelector('#pwa-install-btn')?.addEventListener('click', async () => {
      const installed = await this.installPWA();
      if (installed) {
        document.body.removeChild(installBanner);
      }
    });

    // Handle dismiss button
    installBanner.querySelector('#pwa-dismiss-btn')?.addEventListener('click', () => {
      document.body.removeChild(installBanner);
    });

    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      if (document.body.contains(installBanner)) {
        document.body.removeChild(installBanner);
      }
    }, 10000);
  }

  // Notification management
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('⚠️ Notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  async showNotification(options: NotificationOptions): Promise<void> {
    const hasPermission = await this.requestNotificationPermission();
    
    if (!hasPermission) {
      console.warn('⚠️ Notification permission denied');
      return;
    }

    const defaultOptions = {
      icon: '/icon-192.png',
      badge: '/icon-72.png',
      vibrate: [200, 100, 200], // Niger-appropriate pattern
      data: options.data || {},
      tag: options.tag || 'sahacare-notification'
    };

    if (this.swRegistration) {
      // Use service worker for rich notifications
      await this.swRegistration.showNotification(options.title, {
        ...defaultOptions,
        ...options
      });
    } else {
      // Fallback to basic notification
      new Notification(options.title, {
        ...defaultOptions,
        body: options.body
      });
    }
  }

  // Appointment reminders
  scheduleAppointmentReminder(appointment: {
    id: string;
    patientName: string;
    doctorName: string;
    appointmentDate: string;
    serviceName: string;
  }): void {
    const appointmentTime = new Date(appointment.appointmentDate).getTime();
    const now = Date.now();
    
    // Schedule reminder 1 hour before
    const reminderTime = appointmentTime - (60 * 60 * 1000);
    const timeUntilReminder = reminderTime - now;
    
    if (timeUntilReminder > 0) {
      setTimeout(() => {
        this.showNotification({
          title: 'Rappel de rendez-vous - SahaCare',
          body: `RDV dans 1h: ${appointment.patientName} avec ${appointment.doctorName}`,
          data: { appointmentId: appointment.id },
          tag: `appointment-${appointment.id}`,
          requireInteraction: true,
          actions: [
            { action: 'view', title: 'Voir détails' },
            { action: 'dismiss', title: 'Ignorer' }
          ]
        });
      }, timeUntilReminder);
    }

    // Schedule reminder 15 minutes before for urgent appointments
    const urgentReminderTime = appointmentTime - (15 * 60 * 1000);
    const timeUntilUrgentReminder = urgentReminderTime - now;
    
    if (timeUntilUrgentReminder > 0) {
      setTimeout(() => {
        this.showNotification({
          title: '🚨 Rappel urgent - SahaCare',
          body: `RDV dans 15min: ${appointment.patientName}`,
          data: { appointmentId: appointment.id },
          tag: `urgent-${appointment.id}`,
          requireInteraction: true,
          vibrate: [500, 200, 500, 200, 500]
        });
      }, timeUntilUrgentReminder);
    }
  }

  // Background sync for offline actions
  private setupBackgroundSync(): void {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      console.log('✅ Background sync available for Niger offline resilience');
    } else {
      console.warn('⚠️ Background sync not supported - using alternative offline handling');
      // Fallback: periodically try to sync when online
      setInterval(() => {
        if (this.isOnline) {
          this.syncOfflineActions();
        }
      }, 30000); // Every 30 seconds when online
    }
  }

  async syncOfflineActions(): Promise<void> {
    if (!this.swRegistration) return;

    try {
      await this.swRegistration.sync.register('sync-offline-actions');
      console.log('🔄 Background sync registered for offline actions');
    } catch (error) {
      console.error('❌ Background sync failed:', error);
    }
  }

  // Network status helpers
  isAppOnline(): boolean {
    return this.isOnline;
  }

  onNetworkChange(callback: (isOnline: boolean) => void): () => void {
    const onlineHandler = () => callback(true);
    const offlineHandler = () => callback(false);
    
    this.onlineCallbacks.push(onlineHandler);
    this.offlineCallbacks.push(offlineHandler);
    
    // Return cleanup function
    return () => {
      this.onlineCallbacks = this.onlineCallbacks.filter(cb => cb !== onlineHandler);
      this.offlineCallbacks = this.offlineCallbacks.filter(cb => cb !== offlineHandler);
    };
  }

  // Update management
  private notifyUpdate(): void {
    this.showNotification({
      title: 'Mise à jour SahaCare disponible',
      body: 'Nouvelle version disponible. Redémarrez l\'application.',
      tag: 'app-update',
      actions: [
        { action: 'update', title: 'Mettre à jour' },
        { action: 'later', title: 'Plus tard' }
      ]
    });
  }

  async updateApp(): Promise<void> {
    if (this.swRegistration && this.swRegistration.waiting) {
      this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  }

  // Connection status toast
  private showConnectionToast(message: string, type: 'success' | 'warning' | 'error'): void {
    const toast = document.createElement('div');
    toast.className = 'pwa-connection-toast';
    
    const colors = {
      success: '#059669',
      warning: '#f59e0b',
      error: '#dc2626'
    };
    
    const icons = {
      success: '✅',
      warning: '⚠️',
      error: '❌'
    };
    
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 1001;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      ">
        <span style="font-size: 16px;">${icons[type]}</span>
        <span style="font-weight: 500;">${message}</span>
      </div>
      
      <style>
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      </style>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }

  // Handle service worker messages
  private handleServiceWorkerMessage(data: any): void {
    switch (data.type) {
      case 'OFFLINE_ACTION_SYNCED':
        console.log('✅ Offline action synced:', data.actionId);
        break;
      case 'SYNC_COMPLETE':
        console.log(`✅ Sync complete: ${data.syncedCount} actions`);
        this.showConnectionToast(
          `${data.syncedCount} actions synchronisées`, 
          'success'
        );
        break;
      case 'CACHE_UPDATED':
        console.log('🔄 Cache updated for Niger optimization');
        break;
    }
  }

  // Check if app is installed
  isInstalled(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (navigator as any).standalone === true;
  }

  // Get installation status
  getInstallationStatus(): {
    isInstalled: boolean;
    canInstall: boolean;
    isStandalone: boolean;
  } {
    return {
      isInstalled: this.isInstalled(),
      canInstall: !!this.deferredPrompt,
      isStandalone: window.matchMedia('(display-mode: standalone)').matches
    };
  }

  // Share functionality (for medical reports, prescriptions)
  async shareContent(data: {
    title?: string;
    text?: string;
    url?: string;
    files?: File[];
  }): Promise<boolean> {
    if ('share' in navigator) {
      try {
        await (navigator as any).share(data);
        return true;
      } catch (error) {
        console.log('Share cancelled or failed:', error);
        return false;
      }
    }

    // Fallback: copy to clipboard
    if (data.text && 'clipboard' in navigator) {
      try {
        await navigator.clipboard.writeText(data.text);
        this.showConnectionToast('Contenu copié dans le presse-papiers', 'success');
        return true;
      } catch (error) {
        console.error('Clipboard write failed:', error);
      }
    }

    return false;
  }
}

// Export singleton instance
export const pwa = new PWAManager();
export default pwa;