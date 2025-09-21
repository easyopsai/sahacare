# SahaCare Frontend Architecture Document

## Executive Summary

SahaCare's frontend architecture centers on a React 18.2+ Progressive Web Application optimized for Niger's healthcare infrastructure. The clinic dashboard PWA provides offline-first functionality during frequent power outages, 2G network optimization for <3 second load times, and bilingual support (Hausa/French) with cultural calendar integration. The architecture prioritizes large-button interfaces for clinic staff efficiency, healthcare compliance through comprehensive audit trails, and seamless mobile money integration with Niger's established fintech ecosystem.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-08-31 | 1.0 | Initial frontend architecture document creation | Sarah (PO) |

## Frontend Technology Stack

### Core Framework and Build System

**React Framework:**
- **React**: 18.2+ with concurrent features for improved UX during slow network conditions
- **TypeScript**: 5.3+ for healthcare type safety and comprehensive error prevention
- **Vite**: 5.0+ build optimization specifically configured for 2G network constraints
- **PWA**: Service worker implementation with offline appointment synchronization

**Build and Development:**
- **esbuild**: Via Vite for rapid TypeScript compilation essential in resource-constrained development
- **Nx**: 19.5.0 for monorepo management and shared package coordination
- **ESLint + Prettier**: Code quality with healthcare compliance JSDoc requirements

### State Management Architecture

**Primary State Management:**
- **Zustand**: 4.4+ for lightweight offline-first state management
- **React Query**: Server state management with aggressive offline caching strategies
- **Local Storage**: Persistent appointment data storage during 72-hour power outages

**State Organization Pattern:**
```typescript
// Zustand stores organized by domain
interface AppointmentStore {
  appointments: Appointment[];
  selectedDate: Date;
  syncStatus: 'synced' | 'pending' | 'error';
  addAppointment: (appointment: Appointment) => void;
  markArrived: (id: string) => void;
  markNoShow: (id: string) => void;
}
```

### UI Framework Decision

**Styling Strategy:**
- **Custom CSS**: Performance-optimized CSS modules for Niger infrastructure constraints
- **Headless UI**: Accessibility-compliant base components with unstyled functionality
- **CSS Modules**: Component-scoped styling with BEM methodology for maintainability
- **NO CSS Framework**: Bundle size constraints require <50KB total CSS footprint

**Rationale**: Niger's 2G network conditions require aggressive bundle size optimization. Popular CSS frameworks (Tailwind, Bootstrap, Material-UI) would exceed performance budgets and lack cultural customization needed for Hausa character support and Islamic calendar integration.

## Niger Infrastructure Constraints

### Performance Requirements

**Network Optimization:**
- **Bundle Size**: <500KB initial JavaScript load, <50KB CSS load
- **HTTP Requests**: <20 requests per page to minimize 2G latency impact
- **Component Render Time**: <500ms on minimum 1024x768 clinic displays
- **Time to Interactive**: <3 seconds on 2G connections (per PRD NFR4)

**Caching Strategy:**
- **Service Worker Cache**: 72-hour offline operation capability
- **Local Storage**: 10MB appointment data with intelligent pruning
- **CDN Strategy**: Static assets served from AWS CloudFront Lagos edge

### Cultural and Accessibility Requirements

**Large Button Interface Design:**
- **Touch Targets**: Minimum 44x44px for all interactive elements (WCAG AA compliance)
- **Visual Hierarchy**: High contrast ratios (4.5:1 minimum) optimized for clinic lighting conditions
- **Spacing**: 8px minimum between interactive elements to prevent misclicks during urgent clinic situations

**Bilingual Implementation:**
- **Text Scaling**: French text accommodation (25% longer than Hausa equivalents)
- **Character Support**: Full Unicode rendering for Hausa diacritics (ɓ, ɗ, ƙ, ƴ, ʼy)
- **Cultural Calendar**: Islamic calendar integration with prayer time awareness for appointment scheduling
- **Language Persistence**: Patient language preference flags maintained across sessions and offline periods

**Accessibility Standards:**
- **Keyboard Navigation**: Full clinic workflow accessible via keyboard shortcuts
- **Screen Reader**: Comprehensive ARIA labels for visually impaired clinic staff
- **Color Independence**: Status indicators use icons + color for colorblind accessibility

## Component Architecture

### Directory Structure

```
apps/clinic-interface/src/
├── components/
│   ├── dashboard/
│   │   ├── AppointmentGrid.tsx         # Weekly appointment overview with spatial memory design
│   │   ├── DayNavigation.tsx           # Bilingual date navigation with Islamic calendar
│   │   ├── StatusButtons.tsx           # Large ARRIVED/NO-SHOW buttons with UNDO functionality
│   │   ├── TimeSlotGrid.tsx           # Hour-by-hour appointment slot visualization
│   │   └── WeekOverview.tsx           # 7-day appointment pattern recognition
│   ├── appointments/
│   │   ├── AppointmentBlock.tsx        # Individual appointment display with status indicators
│   │   ├── AppointmentDetails.tsx      # Patient information and medical context
│   │   ├── PatientSearch.tsx           # Fuzzy patient search with typo tolerance
│   │   ├── PrintRoster.tsx            # Emergency offline roster generation
│   │   └── QuickActions.tsx           # Rapid appointment status changes
│   ├── patients/
│   │   ├── PatientProfile.tsx          # Comprehensive patient information display
│   │   ├── PatientHistory.tsx          # Previous appointment and medical history
│   │   └── EmergencyContacts.tsx       # Family contact information with cultural sensitivity
│   ├── common/
│   │   ├── LanguageToggle.tsx          # Hausa/French switching with visual confirmation
│   │   ├── LoadingSpinner.tsx          # 2G network appropriate loading indicators
│   │   ├── OfflineIndicator.tsx        # Clear connection status with retry functionality
│   │   ├── ErrorBoundary.tsx           # Healthcare-compliant error handling with audit trails
│   │   └── PrintButton.tsx            # Emergency print functionality for power outages
│   └── layout/
│       ├── ClinicHeader.tsx           # Clinic branding and navigation with clock display
│       ├── NavigationSidebar.tsx      # Primary workflow navigation
│       └── StatusBar.tsx              # System status and sync indicators
├── pages/
│   ├── Dashboard.tsx                  # Main weekly appointment overview
│   ├── AppointmentDetails.tsx         # Individual appointment management
│   ├── PatientProfile.tsx            # Comprehensive patient management
│   ├── DayView.tsx                   # Single-day detailed appointment list
│   └── PrintView.tsx                 # Printer-optimized roster and queue layouts
├── stores/
│   ├── appointment.store.ts          # Zustand appointment state with offline sync
│   ├── patient.store.ts              # Patient data management with search index
│   ├── offline.store.ts              # Sync status and conflict resolution
│   ├── language.store.ts             # Bilingual preference with cultural calendar
│   └── print.store.ts                # Emergency print queue management
├── services/
│   ├── api/
│   │   ├── appointment-api.ts        # Appointment CRUD with offline queue
│   │   ├── patient-api.ts           # Patient search and profile management
│   │   └── audit-api.ts             # Healthcare compliance logging
│   ├── offline/
│   │   ├── sync.service.ts          # Background synchronization with conflict resolution
│   │   ├── cache.service.ts         # Intelligent cache management and pruning
│   │   └── queue.service.ts         # Offline action queuing with retry logic
│   └── utils/
│       ├── date-formatter.ts        # Bilingual date formatting with Islamic calendar
│       ├── patient-search.ts        # Fuzzy search with Hausa/French normalization
│       └── print-formatter.ts       # Offline roster and queue token generation
└── hooks/
    ├── useAppointments.ts           # Appointment data management with real-time updates
    ├── useOfflineSync.ts            # Offline synchronization status and manual triggers
    ├── usePatientSearch.ts          # Debounced patient search with fuzzy matching
    ├── usePrinter.ts                # Emergency print functionality with offline support
    ├── useLanguage.ts               # Bilingual content switching with persistence
    └── useAuditTrail.ts             # Healthcare compliance logging integration
```

### Component Design Patterns

**Appointment Block Component Pattern:**
```typescript
interface AppointmentBlockProps {
  appointment: Appointment;
  size: 'compact' | 'standard' | 'detailed';
  onStatusChange: (id: string, status: AppointmentStatus) => void;
  isOffline?: boolean;
  language: 'hausa' | 'french';
}

// Visual status indicators with color + icon redundancy
const StatusIndicator = ({ status }: { status: AppointmentStatus }) => (
  <div className={`status-indicator status-${status}`}>
    {status === 'confirmed' && <CheckCircle className="status-icon" />}
    {status === 'arrived' && <UserCheck className="status-icon" />}
    {status === 'no-show' && <XCircle className="status-icon" />}
  </div>
);
```

**Large Button Interface Pattern:**
```typescript
// Minimum 44x44px touch targets with visual feedback
const ClinicButton = ({ 
  onClick, 
  variant = 'primary',
  size = 'large',
  children,
  disabled = false,
  loading = false 
}: ClinicButtonProps) => (
  <button
    className={`clinic-btn clinic-btn--${variant} clinic-btn--${size}`}
    onClick={onClick}
    disabled={disabled || loading}
    style={{ minHeight: '44px', minWidth: '44px' }}
  >
    {loading ? <LoadingSpinner size="small" /> : children}
  </button>
);
```

## Progressive Web App Architecture

### Service Worker Strategy

**Caching Strategy Implementation:**
```typescript
// Service worker cache configuration
const CACHE_STRATEGIES = {
  appointments: 'cache-first',      // Critical offline data
  patients: 'stale-while-revalidate', // Search index with updates
  static: 'cache-first',            // App shell and assets
  api: 'network-first'              // Real-time data with offline fallback
};

// Cache duration optimized for Niger infrastructure
const CACHE_DURATION = {
  appointments: '72-hours',         // Power outage resilience
  patients: '24-hours',            // Daily patient data refresh
  static: '7-days',                // App updates weekly
  emergency: 'indefinite'          // Emergency contact and print data
};
```

**Offline Data Synchronization:**
```typescript
// Background sync with intelligent conflict resolution
interface OfflineSyncQueue {
  actions: OfflineAction[];
  addAction: (action: OfflineAction) => void;
  processQueue: () => Promise<void>;
  resolveConflicts: (conflicts: DataConflict[]) => Promise<void>;
}

// Optimistic updates with rollback capability
const updateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
  // Immediate UI update for clinic staff efficiency
  optimisticallyUpdateUI(id, status);
  
  try {
    await syncToServer(id, status);
    confirmUpdate(id, status);
  } catch (error) {
    if (isOffline(error)) {
      queueForLaterSync(id, status);
    } else {
      rollbackUpdate(id, status);
      showErrorToUser(error);
    }
  }
};
```

### Emergency Offline Functionality

**Print System Architecture:**
```typescript
// Offline roster generation for power outage scenarios
interface EmergencyPrintService {
  generateDailyRoster: (date: Date) => PrintableRoster;
  generateQueueTokens: (appointments: Appointment[]) => PrintableTokens;
  cacheForOfflineAccess: (data: PrintableData) => void;
}

// One-press emergency printing (PRD FR8)
const EmergencyPrintButton = ({ appointments }: { appointments: Appointment[] }) => (
  <button 
    className="emergency-print-btn"
    onClick={() => {
      const roster = generateDailyRoster(new Date());
      const tokens = generateQueueTokens(appointments);
      printImmediately([roster, tokens]);
    }}
  >
    {t('emergency_print', { language })} {/* Bilingual support */}
  </button>
);
```

## Backend Integration Architecture

### API Integration Layer

**Service Abstraction Pattern:**
```typescript
// Unified API service with offline support
class AppointmentAPIService {
  private cache: CacheService;
  private sync: SyncService;
  
  async getAppointments(clinicId: string, date: DateRange): Promise<Appointment[]> {
    // Try cache first for immediate response
    const cached = await this.cache.getAppointments(clinicId, date);
    if (cached && !this.isStale(cached)) {
      // Background refresh while serving cached data
      this.refreshInBackground(clinicId, date);
      return cached.data;
    }
    
    try {
      // Network request with Niger-specific timeout (10s)
      const fresh = await this.networkRequest('/appointments', { clinicId, date }, { timeout: 10000 });
      await this.cache.setAppointments(clinicId, date, fresh);
      return fresh;
    } catch (error) {
      // Fallback to stale cache during network issues
      return cached?.data || [];
    }
  }
}
```

**Real-time Updates with Fallback:**
```typescript
// WebSocket integration with polling fallback for Niger networks
class RealTimeService {
  private ws: WebSocket | null = null;
  private pollingInterval: NodeJS.Timeout | null = null;
  
  connect(clinicId: string) {
    // Attempt WebSocket first
    try {
      this.ws = new WebSocket(`wss://api.sahacare.ne/realtime/${clinicId}`);
      this.setupWebSocketHandlers();
    } catch (error) {
      // Fallback to polling for unreliable connections
      this.startPolling(clinicId);
    }
  }
  
  private startPolling(clinicId: string) {
    // Conservative polling for 2G networks (30 second interval)
    this.pollingInterval = setInterval(() => {
      this.fetchUpdates(clinicId);
    }, 30000);
  }
}
```

### State Management Integration

**Zustand Store Architecture:**
```typescript
// Appointment store with offline-first patterns
interface AppointmentStore {
  // State
  appointments: Record<string, Appointment>;
  selectedDate: Date;
  syncStatus: 'synced' | 'pending' | 'error' | 'offline';
  pendingActions: OfflineAction[];
  
  // Actions
  setAppointments: (appointments: Appointment[]) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  addPendingAction: (action: OfflineAction) => void;
  processPendingActions: () => Promise<void>;
  
  // Selectors
  getAppointmentsByDate: (date: Date) => Appointment[];
  getPendingActionsCount: () => number;
  hasPendingChanges: () => boolean;
}

// Language store with cultural calendar integration
interface LanguageStore {
  currentLanguage: 'hausa' | 'french';
  dateFormat: 'islamic' | 'gregorian';
  prayerTimes: PrayerTime[];
  
  setLanguage: (language: 'hausa' | 'french') => void;
  formatDate: (date: Date) => string;
  isPrayerTime: (time: Date) => boolean;
  getOptimalNotificationTime: (appointment: Appointment) => Date;
}
```

## Performance Optimization Strategy

### Bundle Size Optimization

**Code Splitting Configuration:**
```typescript
// Vite configuration for aggressive code splitting
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'ui': ['zustand', 'headlessui'],
          'appointments': ['./src/components/appointments'],
          'patients': ['./src/components/patients'],
          'offline': ['./src/services/offline']
        }
      }
    },
    target: 'es2020', // Balance modern features with clinic computer compatibility
    chunkSizeWarningLimit: 100, // Aggressive chunk size limits for 2G
  }
});
```

**Asset Optimization:**
```typescript
// Image optimization for clinic use
const CLINIC_IMAGES = {
  avatars: { format: 'webp', maxWidth: 64, quality: 80 },
  icons: { format: 'svg', optimize: true },
  backgrounds: { format: 'webp', maxWidth: 1024, quality: 70 }
};

// Font loading strategy for Hausa character support
const FONT_STRATEGY = {
  display: 'swap',
  preload: ['latin', 'hausa-extended'],
  fallback: ['system-ui', 'Arial', 'sans-serif']
};
```

### Network Optimization

**Request Batching and Caching:**
```typescript
// Intelligent request batching for 2G networks
class RequestBatcher {
  private queue: APIRequest[] = [];
  private timeout: NodeJS.Timeout | null = null;
  
  addRequest(request: APIRequest) {
    this.queue.push(request);
    
    // Debounce batch processing (500ms for user interactions)
    if (this.timeout) clearTimeout(this.timeout);
    this.timeout = setTimeout(() => this.processBatch(), 500);
  }
  
  private async processBatch() {
    if (this.queue.length === 0) return;
    
    // Single HTTP request with multiple operations
    const batchPayload = this.queue.splice(0);
    try {
      await this.sendBatchRequest(batchPayload);
    } catch (error) {
      // Retry individual requests on batch failure
      this.retryIndividually(batchPayload);
    }
  }
}
```

## Testing Strategy

### Component Testing Framework

**React Testing Library Integration:**
```typescript
// Clinic-specific testing utilities
export const renderWithClinicProviders = (ui: ReactElement) => {
  const Providers = ({ children }: { children: ReactNode }) => (
    <LanguageProvider initialLanguage="french">
      <OfflineProvider>
        <AppointmentProvider>
          {children}
        </AppointmentProvider>
      </OfflineProvider>
    </LanguageProvider>
  );
  
  return render(ui, { wrapper: Providers });
};

// Accessibility testing for large button interfaces
export const testAccessibility = async (component: ReactElement) => {
  const { container } = renderWithClinicProviders(component);
  const results = await axe(container);
  
  // Custom rules for clinic interface
  expect(results).toHaveNoViolations();
  
  // Verify minimum touch target sizes
  const buttons = container.querySelectorAll('button');
  buttons.forEach(button => {
    const rect = button.getBoundingClientRect();
    expect(rect.width).toBeGreaterThanOrEqual(44);
    expect(rect.height).toBeGreaterThanOrEqual(44);
  });
};
```

**PWA Testing Framework:**
```typescript
// Service worker testing utilities
export const mockServiceWorker = () => {
  // Mock service worker for testing offline functionality
  const registration = {
    active: { postMessage: jest.fn() },
    update: jest.fn().mockResolvedValue(undefined),
    unregister: jest.fn().mockResolvedValue(true)
  };
  
  Object.defineProperty(navigator, 'serviceWorker', {
    value: {
      register: jest.fn().mockResolvedValue(registration),
      ready: Promise.resolve(registration),
      controller: { postMessage: jest.fn() }
    },
    writable: true
  });
  
  return registration;
};

// Offline scenario testing
export const simulateOffline = () => {
  Object.defineProperty(navigator, 'onLine', {
    value: false,
    writable: true
  });
  
  // Mock fetch to fail for network requests
  global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
};
```

### Performance Testing Integration

**Bundle Analysis and Monitoring:**
```typescript
// Performance budget enforcement
const PERFORMANCE_BUDGETS = {
  initialJS: 500 * 1024,      // 500KB JavaScript
  initialCSS: 50 * 1024,      // 50KB CSS
  totalAssets: 1024 * 1024,   // 1MB total assets
  renderTime: 500,            // 500ms component render time
  interactionDelay: 100       // 100ms interaction response
};

// Automated performance testing
export const testPerformanceBudgets = async () => {
  const stats = await getBuildStats();
  
  Object.entries(PERFORMANCE_BUDGETS).forEach(([metric, budget]) => {
    expect(stats[metric]).toBeLessThanOrEqual(budget);
  });
};
```

## Security and Healthcare Compliance

### Data Security Patterns

**Client-Side Encryption:**
```typescript
// Patient data encryption before local storage
class SecureStorage {
  private encryptionKey: CryptoKey;
  
  async storePatientData(patientId: string, data: PatientData) {
    // Encrypt sensitive fields before local storage
    const encrypted = await this.encrypt({
      ...data,
      emergencyContact: await this.encryptField(data.emergencyContact),
      mobileMoneyNumber: await this.encryptField(data.mobileMoneyNumber)
    });
    
    localStorage.setItem(`patient:${patientId}`, JSON.stringify(encrypted));
  }
  
  private async encryptField(value: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const encrypted = await crypto.subtle.encrypt('AES-GCM', this.encryptionKey, data);
    return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  }
}
```

**Audit Trail Integration:**
```typescript
// Healthcare compliance audit logging
interface AuditEvent {
  userId: string;
  action: 'view' | 'create' | 'update' | 'delete';
  resource: 'patient' | 'appointment' | 'medical-profile';
  resourceId: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent: string;
}

class AuditLogger {
  async logUserAction(event: Omit<AuditEvent, 'timestamp' | 'userAgent'>) {
    const auditEvent: AuditEvent = {
      ...event,
      timestamp: new Date(),
      userAgent: navigator.userAgent
    };
    
    // Store locally and sync to backend
    await this.storeAuditEvent(auditEvent);
    await this.syncAuditEvents();
  }
}
```

## Deployment and Build Configuration

### Production Build Optimization

**Vite Production Configuration:**
```typescript
// Production build configuration for Niger deployment
export default defineConfig({
  build: {
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari13.1'],
    minify: 'esbuild',
    sourcemap: false, // Reduce bundle size for production
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js'
      }
    }
  },
  
  // PWA configuration
  pwa: {
    registerType: 'autoUpdate',
    workbox: {
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/api\.sahacare\.ne\//,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-cache',
            expiration: { maxEntries: 50, maxAgeSeconds: 300 }
          }
        }
      ]
    }
  }
});
```

### Docker Integration

**Multi-stage Docker Build:**
```dockerfile
# Production Dockerfile for clinic interface
FROM node:20-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Niger-specific configuration
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

This comprehensive frontend architecture document provides the development team with specific implementation guidance for the React PWA clinic dashboard, resolving the critical blocking issue identified in the PO validation while ensuring alignment with Niger's healthcare infrastructure requirements and cultural considerations.