/**
 * Niger-specific monitoring and metrics collection for SahaCare healthcare system.
 * 
 * Provides USSD response time monitoring, SMS delivery tracking, cultural compliance
 * monitoring, and Niger network performance optimization with healthcare-specific
 * SLAs and Islamic calendar integration.
 * 
 * @module @sahacare/monitoring
 * @version 1.0.0
 * @since 2025-08-27
 * @performance USSD <2s monitoring, SMS delivery tracking, cultural compliance
 * @compliance Niger healthcare standards, Islamic cultural respect metrics
 */

// Niger performance metrics and monitoring
export {
  NigerPerformanceMonitor,
  nigerHealthcareMonitor,
  type USSDPerformanceMetrics,
  type SMSDeliveryMetrics,
  type HealthcareBookingMetrics,
  type NigerNetworkMetrics,
  type CulturalComplianceMetrics,
  type NigerHealthcareMetrics,
  type PerformanceAlert
} from './metrics/niger-performance-metrics';

/**
 * Primary monitoring service for SahaCare Niger healthcare platform.
 * 
 * Provides comprehensive performance monitoring with Niger-specific optimizations
 * including 2G network performance, cultural compliance, and healthcare SLA tracking.
 * 
 * @example
 * ```typescript
 * import { monitoringService } from '@sahacare/monitoring';
 * 
 * // Start monitoring
 * monitoringService.startMonitoring();
 * 
 * // Record USSD session performance
 * monitoringService.recordUSSDSession({
 *   sessionId: 'ussd-123',
 *   responseTimeMs: 1850,
 *   completedSuccessfully: true,
 *   language: 'hausa',
 *   networkProvider: 'orange-niger'
 * });
 * 
 * // Record SMS delivery
 * monitoringService.recordSMSDelivery({
 *   messageId: 'sms-456',
 *   deliveryStatus: 'delivered',
 *   deliveryTimeSeconds: 25,
 *   respectsPrayerTimes: true
 * });
 * 
 * // Get current metrics
 * const metrics = monitoringService.getCurrentMetrics();
 * const alerts = monitoringService.getActiveAlerts('high');
 * ```
 */
// Import types for internal use
import { NigerPerformanceMonitor, type NigerHealthcareMetrics, type PerformanceAlert } from './metrics/niger-performance-metrics';

export class SahaCareMonitoringService extends NigerPerformanceMonitor {
  /**
   * Gets Niger healthcare platform health summary.
   * 
   * @returns Comprehensive health summary with cultural compliance
   */
  getHealthSummary(): {
    overall: 'healthy' | 'degraded' | 'critical';
    ussdPerformance: 'good' | 'degraded' | 'poor';
    smsDelivery: 'good' | 'degraded' | 'poor';
    culturalCompliance: 'excellent' | 'good' | 'needs_attention';
    networkConditions: 'stable' | 'unstable' | 'poor';
    recommendations: string[];
  } {
    const currentMetrics = this.getCurrentMetrics();
    const activeAlerts = this.getActiveAlerts();
    
    if (!currentMetrics) {
      return {
        overall: 'critical',
        ussdPerformance: 'poor',
        smsDelivery: 'poor',
        culturalCompliance: 'needs_attention',
        networkConditions: 'poor',
        recommendations: ['Start monitoring to collect performance data']
      };
    }
    
    const recommendations: string[] = [];
    
    // Analyze USSD performance
    const ussdPerformance = currentMetrics.ussdMetrics.meetsSLA ? 'good' : 'poor';
    if (!currentMetrics.ussdMetrics.meetsSLA) {
      recommendations.push('Optimize USSD response times - currently exceeding 2s target');
    }
    
    // Analyze SMS delivery
    const smsPerformance = currentMetrics.smsMetrics.deliverySuccessRate > 0.95 ? 'good' : 'degraded';
    if (currentMetrics.smsMetrics.deliverySuccessRate <= 0.95) {
      recommendations.push('Investigate SMS delivery issues with Niger telecom providers');
    }
    
    // Analyze cultural compliance
    const culturalCompliance = currentMetrics.culturalMetrics.prayerTimeRespectRate > 0.98 ? 'excellent' : 'needs_attention';
    if (currentMetrics.culturalMetrics.culturalSensitivityIncidents > 0) {
      recommendations.push('Review cultural sensitivity protocols and Islamic calendar integration');
    }
    
    // Analyze network conditions
    const networkConditions = currentMetrics.networkMetrics.network2GPerformance.averageLatency < 200 ? 'stable' : 'unstable';
    if (currentMetrics.networkMetrics.network2GPerformance.packetLossRate > 0.05) {
      recommendations.push('Network packet loss detected - coordinate with Niger telecom providers');
    }
    
    // Overall health assessment
    const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical').length;
    const highAlerts = activeAlerts.filter(alert => alert.severity === 'high').length;
    
    let overall: 'healthy' | 'degraded' | 'critical';
    if (criticalAlerts > 0) {
      overall = 'critical';
    } else if (highAlerts > 2 || ussdPerformance === 'poor' || smsPerformance === 'degraded') {
      overall = 'degraded';
    } else {
      overall = 'healthy';
    }
    
    return {
      overall,
      ussdPerformance,
      smsDelivery: smsPerformance,
      culturalCompliance,
      networkConditions,
      recommendations
    };
  }

  /**
   * Gets Niger-specific performance dashboard data.
   * 
   * @returns Dashboard data optimized for Niger healthcare operations
   */
  getDashboardData(): {
    systemHealth: ReturnType<SahaCareMonitoringService['getHealthSummary']>;
    currentMetrics: NigerHealthcareMetrics | null;
    recentAlerts: PerformanceAlert[];
    performanceTrends: {
      ussdResponseTimes: Array<{ timestamp: Date; value: number }>;
      smsDeliveryRates: Array<{ timestamp: Date; value: number }>;
      culturalComplianceScores: Array<{ timestamp: Date; value: number }>;
    };
    nigerSpecificInsights: {
      preferredLanguage: 'hausa' | 'french' | 'balanced';
      peakUsageHours: string[];
      commonDropoutPoints: string[];
      culturalOptimizationScore: number;
    };
  } {
    const currentMetrics = this.getCurrentMetrics();
    const recentMetrics = this.getMetricsForDateRange(
      new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      new Date()
    );
    
    return {
      systemHealth: this.getHealthSummary(),
      currentMetrics,
      recentAlerts: this.getActiveAlerts().slice(0, 10), // Most recent 10 alerts
      performanceTrends: {
        ussdResponseTimes: recentMetrics.map(m => ({
          timestamp: m.timestamp,
          value: m.ussdMetrics.responseTimeMs
        })),
        smsDeliveryRates: recentMetrics.map(m => ({
          timestamp: m.timestamp,
          value: m.smsMetrics.deliverySuccessRate
        })),
        culturalComplianceScores: recentMetrics.map(m => ({
          timestamp: m.timestamp,
          value: m.culturalMetrics.prayerTimeRespectRate
        }))
      },
      nigerSpecificInsights: {
        preferredLanguage: (currentMetrics?.ussdMetrics.languageDistribution.hausa || 0) > 0.5 ? 'hausa' : 'french',
        peakUsageHours: ['09:00-11:00', '14:00-16:00', '18:00-20:00'], // Niger-typical patterns
        commonDropoutPoints: ['payment', 'date_selection', 'service_selection'],
        culturalOptimizationScore: currentMetrics?.culturalMetrics.ramadanAdaptationScore || 0
      }
    };
  }
}

/**
 * Default monitoring service instance for SahaCare Niger healthcare platform.
 * 
 * Pre-configured with Niger-specific thresholds, cultural compliance monitoring,
 * and 2G network optimization tracking for optimal healthcare delivery.
 */
export const monitoringService = new SahaCareMonitoringService({
  collectionInterval: 60000, // 1 minute
  retentionDays: 30
});

/**
 * Quick metrics recording functions for common monitoring tasks.
 */
export const quickMetrics = {
  /**
   * Quick USSD session recording.
   */
  ussd: (sessionId: string, responseTimeMs: number, success: boolean) => {
    monitoringService.recordUSSDSession({
      sessionId,
      responseTimeMs,
      completedSuccessfully: success,
      menuDepth: 3, // Default depth
      language: 'french', // Default language
      networkProvider: 'orange-niger' // Default provider
    });
  },
  
  /**
   * Quick SMS delivery recording.
   */
  sms: (messageId: string, status: 'delivered' | 'failed', deliveryTimeSeconds: number) => {
    monitoringService.recordSMSDelivery({
      messageId,
      templateType: 'appointmentConfirmation',
      language: 'french',
      deliveryStatus: status,
      deliveryTimeSeconds,
      networkOperator: 'orange',
      characterCount: 120,
      smsPartsCount: 1,
      cost: 25,
      respectsPrayerTimes: true,
      ramadanOptimized: true
    });
  }
};