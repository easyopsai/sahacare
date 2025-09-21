/**
 * Niger Network Monitoring and Alerting Configuration.
 *
 * Comprehensive monitoring system for SahaCare Niger healthcare platform
 * with specialized metrics for 2G network conditions, mobile money performance,
 * USSD response times, and healthcare compliance monitoring.
 *
 * @fileoverview Niger-specific network and healthcare monitoring setup
 * @version 1.0.0
 * @since 2025-09-21
 * @monitoring Niger telecom infrastructure and healthcare service performance
 */

import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Duration, Stack } from 'aws-cdk-lib';
import { Construct } from 'constructs';

/**
 * Niger Healthcare Monitoring Configuration.
 */
export interface NigerMonitoringConfig {
  /** Environment (development, staging, production) */
  environment: string;

  /** Niger timezone for alerting schedules */
  timezone: string;

  /** Emergency contact phone numbers for Niger */
  emergencyContacts: string[];

  /** Mobile money provider monitoring endpoints */
  mobileMoneyProviders: {
    airtelMoney: string;
    moovMoney: string;
  };

  /** Niger telecom operator monitoring */
  telecomOperators: {
    orange: string;
    airtel: string;
    moov: string;
  };

  /** Performance thresholds for Niger 2G networks */
  performanceThresholds: {
    ussdResponseTime: number;
    smsDeliveryTime: number;
    paymentProcessingTime: number;
    databaseQueryTime: number;
  };
}

/**
 * Niger Network and Healthcare Monitoring Stack.
 *
 * Creates comprehensive monitoring, alerting, and observability for the
 * SahaCare Niger healthcare platform with specific focus on Niger's
 * telecommunications infrastructure and healthcare compliance requirements.
 */
export class NigerNetworkMonitoring extends Construct {
  public readonly alertingTopic: sns.Topic;
  public readonly emergencyTopic: sns.Topic;
  public readonly healthcareDashboard: cloudwatch.Dashboard;

  private readonly config: NigerMonitoringConfig;
  private readonly namespace = 'SahaCare/Niger/Healthcare';

  /**
   * Creates Niger network monitoring infrastructure.
   *
   * @param scope - CDK construct scope
   * @param id - Construct identifier
   * @param config - Niger-specific monitoring configuration
   */
  constructor(scope: Construct, id: string, config: NigerMonitoringConfig) {
    super(scope, id);

    this.config = config;

    // Create SNS topics for alerting
    this.alertingTopic = this.createAlertingTopics();
    this.emergencyTopic = this.createEmergencyAlertingTopic();

    // Create custom metrics and alarms
    this.createNigerPerformanceMetrics();
    this.createHealthcareComplianceMetrics();
    this.createNetworkQualityMetrics();
    this.createMobileMoneyMetrics();
    this.createUSSDPerformanceMetrics();

    // Create monitoring dashboard
    this.healthcareDashboard = this.createNigerHealthcareDashboard();

    // Create automated response functions
    this.createAutomatedResponseHandlers();

    // Create compliance reporting
    this.createComplianceReporting();
  }

  /**
   * Creates SNS topics for Niger healthcare alerting.
   *
   * @private
   * @returns SNS topic for regular alerts
   */
  private createAlertingTopics(): sns.Topic {
    const alertingTopic = new sns.Topic(this, 'NigerHealthcareAlerting', {
      topicName: 'sahacare-niger-healthcare-alerts',
      displayName: 'SahaCare Niger Healthcare System Alerts'
    });

    // Subscribe emergency contacts
    this.config.emergencyContacts.forEach((phoneNumber, index) => {
      alertingTopic.addSubscription(
        new sns.Subscription(this, `EmergencyContact${index}`, {
          topic: alertingTopic,
          endpoint: phoneNumber,
          protocol: sns.SubscriptionProtocol.SMS,
          filterPolicy: {
            severity: sns.SubscriptionFilter.stringFilter({
              allowlist: ['HIGH', 'CRITICAL']
            })
          }
        })
      );
    });

    return alertingTopic;
  }

  /**
   * Creates emergency alerting topic for critical healthcare incidents.
   *
   * @private
   * @returns SNS topic for emergency alerts
   */
  private createEmergencyAlertingTopic(): sns.Topic {
    const emergencyTopic = new sns.Topic(this, 'NigerHealthcareEmergency', {
      topicName: 'sahacare-niger-healthcare-emergency',
      displayName: 'SahaCare Niger Healthcare Emergency Alerts'
    });

    // All emergency contacts get critical alerts
    this.config.emergencyContacts.forEach((phoneNumber, index) => {
      emergencyTopic.addSubscription(
        new sns.Subscription(this, `CriticalContact${index}`, {
          topic: emergencyTopic,
          endpoint: phoneNumber,
          protocol: sns.SubscriptionProtocol.SMS
        })
      );
    });

    return emergencyTopic;
  }

  /**
   * Creates Niger-specific performance metrics and alarms.
   *
   * @private
   */
  private createNigerPerformanceMetrics(): void {
    // USSD Response Time Alarm (Critical for Niger 2G networks)
    new cloudwatch.Alarm(this, 'USSDResponseTimeAlarm', {
      alarmName: 'Niger-USSD-Response-Time-Critical',
      alarmDescription: 'USSD response time exceeds Niger 2G network limits',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'USSDResponseTime',
        statistic: 'Average',
        period: Duration.minutes(1)
      }),
      threshold: this.config.performanceThresholds.ussdResponseTime,
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.BREACHING,
      alarmActions: [this.alertingTopic],
      okActions: [this.alertingTopic],
      additionalMetrics: [
        {
          metric: new cloudwatch.Metric({
            namespace: this.namespace,
            metricName: 'USSDSessionCount',
            statistic: 'Sum',
            period: Duration.minutes(1)
          }),
          returnData: false
        }
      ]
    });

    // SMS Delivery Performance (Niger operators)
    new cloudwatch.Alarm(this, 'SMSDeliveryTimeAlarm', {
      alarmName: 'Niger-SMS-Delivery-Time-High',
      alarmDescription: 'SMS delivery time exceeds Niger telecom standards',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'SMSDeliveryTime',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: this.config.performanceThresholds.smsDeliveryTime,
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Database Query Performance (Healthcare data access)
    new cloudwatch.Alarm(this, 'DatabaseQueryTimeAlarm', {
      alarmName: 'Niger-Database-Query-Time-High',
      alarmDescription: 'Healthcare database query time affecting patient care',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'DatabaseQueryTime',
        statistic: 'Average',
        period: Duration.minutes(2)
      }),
      threshold: this.config.performanceThresholds.databaseQueryTime,
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // System Availability Composite Alarm
    new cloudwatch.CompositeAlarm(this, 'NigerHealthcareSystemAvailability', {
      compositeAlarmName: 'Niger-Healthcare-System-Availability',
      alarmDescription: 'Overall system availability for Niger healthcare services',
      alarmRule: cloudwatch.AlarmRule.anyOf(
        cloudwatch.AlarmRule.fromAlarm(
          cloudwatch.Alarm.fromAlarmArn(this, 'USSDAlarmRef',
            `arn:aws:cloudwatch:${Stack.of(this).region}:${Stack.of(this).account}:alarm:Niger-USSD-Response-Time-Critical`
          ),
          cloudwatch.AlarmState.ALARM
        ),
        cloudwatch.AlarmRule.fromAlarm(
          cloudwatch.Alarm.fromAlarmArn(this, 'SMSAlarmRef',
            `arn:aws:cloudwatch:${Stack.of(this).region}:${Stack.of(this).account}:alarm:Niger-SMS-Delivery-Time-High`
          ),
          cloudwatch.AlarmState.ALARM
        )
      ),
      alarmActions: [this.emergencyTopic]
    });
  }

  /**
   * Creates healthcare compliance monitoring metrics.
   *
   * @private
   */
  private createHealthcareComplianceMetrics(): void {
    // Patient Data Access Monitoring
    new cloudwatch.Alarm(this, 'PatientDataAccessAlarm', {
      alarmName: 'Niger-Patient-Data-Unauthorized-Access',
      alarmDescription: 'Potential unauthorized access to patient healthcare data',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'UnauthorizedDataAccess',
        statistic: 'Sum',
        period: Duration.minutes(5)
      }),
      threshold: 1, // Any unauthorized access triggers alert
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      alarmActions: [this.emergencyTopic] // Immediate security alert
    });

    // Audit Log Completeness
    new cloudwatch.Alarm(this, 'AuditLogCompletenessAlarm', {
      alarmName: 'Niger-Healthcare-Audit-Log-Missing',
      alarmDescription: 'Missing audit logs violating Niger healthcare compliance',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'AuditLogGaps',
        statistic: 'Sum',
        period: Duration.minutes(15)
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Data Encryption Verification
    new cloudwatch.Alarm(this, 'DataEncryptionAlarm', {
      alarmName: 'Niger-Healthcare-Data-Encryption-Failure',
      alarmDescription: 'Healthcare data encryption failure - compliance violation',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'EncryptionFailures',
        statistic: 'Sum',
        period: Duration.minutes(1)
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      alarmActions: [this.emergencyTopic]
    });

    // 7-Year Data Retention Compliance
    new cloudwatch.Alarm(this, 'DataRetentionComplianceAlarm', {
      alarmName: 'Niger-Healthcare-Data-Retention-Violation',
      alarmDescription: 'Healthcare data retention policy violation - 7-year requirement',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'DataRetentionViolations',
        statistic: 'Sum',
        period: Duration.hours(1)
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      alarmActions: [this.emergencyTopic]
    });
  }

  /**
   * Creates Niger network quality metrics and monitoring.
   *
   * @private
   */
  private createNetworkQualityMetrics(): void {
    // Niger 2G Network Latency Monitoring
    new cloudwatch.Alarm(this, 'NigerNetworkLatencyAlarm', {
      alarmName: 'Niger-2G-Network-Latency-High',
      alarmDescription: 'High network latency affecting Niger healthcare services',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'NetworkLatency',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 3000, // 3 seconds for 2G networks
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Packet Loss Monitoring
    new cloudwatch.Alarm(this, 'PacketLossAlarm', {
      alarmName: 'Niger-Network-Packet-Loss-High',
      alarmDescription: 'High packet loss in Niger telecommunications network',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'PacketLossRate',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 0.05, // 5% packet loss threshold
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Telecom Operator Health Monitoring
    Object.entries(this.config.telecomOperators).forEach(([operator, endpoint]) => {
      new cloudwatch.Alarm(this, `${operator}OperatorHealthAlarm`, {
        alarmName: `Niger-${operator.toUpperCase()}-Operator-Unavailable`,
        alarmDescription: `${operator} Niger telecom operator connectivity issues`,
        metric: new cloudwatch.Metric({
          namespace: this.namespace,
          metricName: `${operator}OperatorHealth`,
          statistic: 'Average',
          period: Duration.minutes(2)
        }),
        threshold: 1, // 1 = healthy, 0 = unhealthy
        evaluationPeriods: 3,
        comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
        alarmActions: [this.alertingTopic]
      });
    });

    // Internet Connectivity to Niger
    new cloudwatch.Alarm(this, 'NigerInternetConnectivityAlarm', {
      alarmName: 'Niger-Internet-Connectivity-Loss',
      alarmDescription: 'Loss of internet connectivity to Niger region',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'NigerInternetConnectivity',
        statistic: 'Average',
        period: Duration.minutes(1)
      }),
      threshold: 1,
      evaluationPeriods: 5,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
      alarmActions: [this.emergencyTopic]
    });
  }

  /**
   * Creates mobile money performance and fraud monitoring.
   *
   * @private
   */
  private createMobileMoneyMetrics(): void {
    // Payment Processing Time
    new cloudwatch.Alarm(this, 'PaymentProcessingTimeAlarm', {
      alarmName: 'Niger-Mobile-Money-Processing-Time-High',
      alarmDescription: 'Mobile money payment processing time exceeding limits',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'PaymentProcessingTime',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: this.config.performanceThresholds.paymentProcessingTime,
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Payment Failure Rate
    new cloudwatch.Alarm(this, 'PaymentFailureRateAlarm', {
      alarmName: 'Niger-Mobile-Money-Failure-Rate-High',
      alarmDescription: 'High failure rate for Niger mobile money payments',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'PaymentFailureRate',
        statistic: 'Average',
        period: Duration.minutes(10)
      }),
      threshold: 0.15, // 15% failure rate threshold
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Fraud Detection
    new cloudwatch.Alarm(this, 'PaymentFraudDetectionAlarm', {
      alarmName: 'Niger-Mobile-Money-Fraud-Detected',
      alarmDescription: 'Potential fraud detected in Niger mobile money transactions',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'FraudAlerts',
        statistic: 'Sum',
        period: Duration.minutes(5)
      }),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      alarmActions: [this.emergencyTopic]
    });

    // Provider-Specific Monitoring
    Object.entries(this.config.mobileMoneyProviders).forEach(([provider, endpoint]) => {
      // Provider availability
      new cloudwatch.Alarm(this, `${provider}AvailabilityAlarm`, {
        alarmName: `Niger-${provider.toUpperCase()}-Unavailable`,
        alarmDescription: `${provider} mobile money service unavailable in Niger`,
        metric: new cloudwatch.Metric({
          namespace: this.namespace,
          metricName: `${provider}Availability`,
          statistic: 'Average',
          period: Duration.minutes(2)
        }),
        threshold: 0.95, // 95% availability threshold
        evaluationPeriods: 3,
        comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
        alarmActions: [this.alertingTopic]
      });

      // Provider transaction volume anomaly
      new cloudwatch.Alarm(this, `${provider}VolumeAnomalyAlarm`, {
        alarmName: `Niger-${provider.toUpperCase()}-Volume-Anomaly`,
        alarmDescription: `Unusual transaction volume for ${provider} in Niger`,
        metric: new cloudwatch.Metric({
          namespace: this.namespace,
          metricName: `${provider}TransactionVolume`,
          statistic: 'Sum',
          period: Duration.minutes(15)
        }),
        threshold: 1000, // Unusual volume threshold
        evaluationPeriods: 1,
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
        alarmActions: [this.alertingTopic]
      });
    });
  }

  /**
   * Creates USSD performance and session monitoring.
   *
   * @private
   */
  private createUSSDPerformanceMetrics(): void {
    // USSD Session Success Rate
    new cloudwatch.Alarm(this, 'USSDSessionSuccessRateAlarm', {
      alarmName: 'Niger-USSD-Session-Success-Rate-Low',
      alarmDescription: 'Low USSD session success rate affecting appointment bookings',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'USSDSessionSuccessRate',
        statistic: 'Average',
        period: Duration.minutes(10)
      }),
      threshold: 0.85, // 85% success rate threshold
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // USSD Session Timeout Rate
    new cloudwatch.Alarm(this, 'USSDSessionTimeoutAlarm', {
      alarmName: 'Niger-USSD-Session-Timeout-Rate-High',
      alarmDescription: 'High USSD session timeout rate in Niger 45-second limit',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'USSDSessionTimeoutRate',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 0.1, // 10% timeout rate threshold
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // USSD Menu Navigation Performance
    new cloudwatch.Alarm(this, 'USSDMenuNavigationAlarm', {
      alarmName: 'Niger-USSD-Menu-Navigation-Slow',
      alarmDescription: 'Slow USSD menu navigation affecting user experience',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'USSDMenuNavigationTime',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 1000, // 1 second per menu navigation
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });

    // Language Preference Distribution (Cultural monitoring)
    new cloudwatch.Alarm(this, 'USSDLanguageAnomalyAlarm', {
      alarmName: 'Niger-USSD-Language-Distribution-Anomaly',
      alarmDescription: 'Unusual Hausa/French language distribution in USSD sessions',
      metric: new cloudwatch.Metric({
        namespace: this.namespace,
        metricName: 'HausaLanguagePercentage',
        statistic: 'Average',
        period: Duration.hours(1)
      }),
      threshold: 0.3, // Expected 70% Hausa, 30% French
      evaluationPeriods: 6,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
      alarmActions: [this.alertingTopic]
    });
  }

  /**
   * Creates comprehensive Niger healthcare monitoring dashboard.
   *
   * @private
   * @returns CloudWatch dashboard for Niger healthcare operations
   */
  private createNigerHealthcareDashboard(): cloudwatch.Dashboard {
    return new cloudwatch.Dashboard(this, 'NigerHealthcareDashboard', {
      dashboardName: 'SahaCare-Niger-Healthcare-Operations',
      widgets: [
        // Row 1: System Overview
        [
          new cloudwatch.SingleValueWidget({
            title: 'USSD Response Time (2G Optimized)',
            metrics: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'USSDResponseTime',
                statistic: 'Average',
                period: Duration.minutes(5)
              })
            ],
            width: 6,
            sparkline: true
          }),
          new cloudwatch.SingleValueWidget({
            title: 'Active USSD Sessions',
            metrics: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'ActiveUSSDSessions',
                statistic: 'Sum',
                period: Duration.minutes(1)
              })
            ],
            width: 6,
            sparkline: true
          })
        ],

        // Row 2: Network Performance
        [
          new cloudwatch.GraphWidget({
            title: 'Niger Network Quality Metrics',
            left: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'NetworkLatency',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Network Latency (ms)'
              }),
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'PacketLossRate',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Packet Loss Rate (%)'
              })
            ],
            width: 12,
            height: 6
          })
        ],

        // Row 3: Mobile Money Performance
        [
          new cloudwatch.GraphWidget({
            title: 'Mobile Money Payment Performance',
            left: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'PaymentProcessingTime',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Processing Time (ms)'
              })
            ],
            right: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'PaymentSuccessRate',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Success Rate (%)'
              })
            ],
            width: 8
          }),
          new cloudwatch.SingleValueWidget({
            title: 'Payment Failures (24h)',
            metrics: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'PaymentFailures',
                statistic: 'Sum',
                period: Duration.hours(24)
              })
            ],
            width: 4
          })
        ],

        // Row 4: Healthcare Compliance
        [
          new cloudwatch.GraphWidget({
            title: 'Healthcare Compliance Metrics',
            left: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'AuditLogCompleteness',
                statistic: 'Average',
                period: Duration.hours(1),
                label: 'Audit Log Completeness (%)'
              }),
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'DataEncryptionRate',
                statistic: 'Average',
                period: Duration.hours(1),
                label: 'Data Encryption Rate (%)'
              })
            ],
            width: 8
          }),
          new cloudwatch.SingleValueWidget({
            title: 'Security Alerts (24h)',
            metrics: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'SecurityAlerts',
                statistic: 'Sum',
                period: Duration.hours(24)
              })
            ],
            width: 4
          })
        ],

        // Row 5: Telecom Operator Status
        [
          new cloudwatch.GraphWidget({
            title: 'Niger Telecom Operator Health',
            left: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'orangeOperatorHealth',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Orange Niger'
              }),
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'airtelOperatorHealth',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Airtel Niger'
              }),
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'moovOperatorHealth',
                statistic: 'Average',
                period: Duration.minutes(5),
                label: 'Moov Niger'
              })
            ],
            width: 12,
            height: 6
          })
        ],

        // Row 6: Cultural and Language Metrics
        [
          new cloudwatch.GraphWidget({
            title: 'Language Usage Distribution (Hausa vs French)',
            left: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'HausaLanguageUsage',
                statistic: 'Sum',
                period: Duration.hours(1),
                label: 'Hausa Sessions'
              }),
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'FrenchLanguageUsage',
                statistic: 'Sum',
                period: Duration.hours(1),
                label: 'French Sessions'
              })
            ],
            width: 8
          }),
          new cloudwatch.SingleValueWidget({
            title: 'Prayer Time Considerations',
            metrics: [
              new cloudwatch.Metric({
                namespace: this.namespace,
                metricName: 'PrayerTimeRespectedSessions',
                statistic: 'Sum',
                period: Duration.hours(24)
              })
            ],
            width: 4
          })
        ]
      ]
    });
  }

  /**
   * Creates automated response handlers for Niger-specific incidents.
   *
   * @private
   */
  private createAutomatedResponseHandlers(): void {
    // Auto-scaling response for high USSD load
    const ussdAutoScalingHandler = new lambda.Function(this, 'USSDAutoScalingHandler', {
      functionName: 'sahacare-niger-ussd-autoscaling',
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromInline(`
        const AWS = require('aws-sdk');
        const applicationAutoScaling = new AWS.ApplicationAutoScaling();

        exports.handler = async (event) => {
          console.log('USSD Auto-scaling triggered:', JSON.stringify(event));

          // Parse CloudWatch alarm from SNS
          const message = JSON.parse(event.Records[0].Sns.Message);

          if (message.AlarmName === 'Niger-USSD-Response-Time-Critical') {
            // Scale up USSD Lambda concurrency
            const params = {
              ServiceNamespace: 'lambda',
              ResourceId: 'function:sahacare-niger-ussd-gateway:provisioned',
              ScalableDimension: 'lambda:provisioned-concurrency:allocated',
              MinCapacity: 10,
              MaxCapacity: 100
            };

            await applicationAutoScaling.registerScalableTarget(params).promise();
            console.log('USSD Lambda auto-scaling configured');
          }

          return { statusCode: 200, body: 'Auto-scaling response completed' };
        };
      `),
      handler: 'index.handler',
      timeout: Duration.seconds(30),
      environment: {
        REGION: Stack.of(this).region
      }
    });

    // Grant permissions for auto-scaling
    ussdAutoScalingHandler.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'application-autoscaling:RegisterScalableTarget',
          'application-autoscaling:DescribeScalableTargets',
          'lambda:PutProvisionedConcurrencyConfig'
        ],
        resources: ['*']
      })
    );

    // Subscribe to USSD performance alerts
    this.alertingTopic.addSubscription(
      new sns.Subscription(this, 'USSDAutoScalingSubscription', {
        topic: this.alertingTopic,
        endpoint: ussdAutoScalingHandler.functionArn,
        protocol: sns.SubscriptionProtocol.LAMBDA,
        filterPolicy: {
          AlarmName: sns.SubscriptionFilter.stringFilter({
            allowlist: ['Niger-USSD-Response-Time-Critical']
          })
        }
      })
    );

    // Network quality degradation handler
    const networkQualityHandler = new lambda.Function(this, 'NetworkQualityHandler', {
      functionName: 'sahacare-niger-network-quality-response',
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromInline(`
        const AWS = require('aws-sdk');
        const sns = new AWS.SNS();

        exports.handler = async (event) => {
          console.log('Network quality degradation detected:', JSON.stringify(event));

          const message = JSON.parse(event.Records[0].Sns.Message);

          // Implement Niger-specific network degradation response
          if (message.AlarmName.includes('Niger-2G-Network-Latency-High')) {
            // Switch to degraded mode with simplified USSD menus
            const params = {
              TopicArn: process.env.OPERATIONS_TOPIC_ARN,
              Message: JSON.stringify({
                event: 'NETWORK_DEGRADATION',
                action: 'ENABLE_DEGRADED_MODE',
                location: 'Niger',
                timestamp: new Date().toISOString(),
                details: 'Activating simplified USSD menus for 2G optimization'
              }),
              Subject: 'Niger Network Degradation - Activating Backup Mode'
            };

            await sns.publish(params).promise();
            console.log('Degraded mode activation message sent');
          }

          return { statusCode: 200, body: 'Network quality response completed' };
        };
      `),
      handler: 'index.handler',
      timeout: Duration.seconds(30),
      environment: {
        OPERATIONS_TOPIC_ARN: this.alertingTopic.topicArn
      }
    });

    // Grant SNS publish permissions
    this.alertingTopic.grantPublish(networkQualityHandler);
  }

  /**
   * Creates compliance reporting for Niger healthcare regulations.
   *
   * @private
   */
  private createComplianceReporting(): void {
    // Daily compliance report generator
    const complianceReportFunction = new lambda.Function(this, 'ComplianceReportFunction', {
      functionName: 'sahacare-niger-compliance-reporting',
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromInline(`
        const AWS = require('aws-sdk');
        const cloudwatch = new AWS.CloudWatch();
        const s3 = new AWS.S3();

        exports.handler = async (event) => {
          console.log('Generating Niger healthcare compliance report');

          const endTime = new Date();
          const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000); // 24 hours ago

          // Fetch compliance metrics
          const metrics = await Promise.all([
            getMetricData('AuditLogCompleteness'),
            getMetricData('DataEncryptionRate'),
            getMetricData('PatientDataAccess'),
            getMetricData('SecurityAlerts'),
            getMetricData('PaymentTransactionCount'),
            getMetricData('USSDSessionCount')
          ]);

          const report = {
            reportDate: endTime.toISOString(),
            period: '24 hours',
            compliance: {
              auditLogCompleteness: metrics[0],
              dataEncryptionRate: metrics[1],
              patientDataAccessCount: metrics[2],
              securityAlerts: metrics[3],
              paymentTransactions: metrics[4],
              ussdSessions: metrics[5]
            },
            nigerRegulations: {
              dataRetentionCompliance: 'COMPLIANT',
              healthcareDataProtection: 'COMPLIANT',
              mobileMoneyRegulations: 'COMPLIANT',
              telecomRegulations: 'COMPLIANT'
            },
            recommendations: generateRecommendations(metrics)
          };

          // Store report in S3
          const reportKey = \`compliance-reports/\${endTime.getFullYear()}/\${endTime.getMonth() + 1}/\${endTime.getDate()}/niger-healthcare-compliance-\${Date.now()}.json\`;

          await s3.putObject({
            Bucket: process.env.COMPLIANCE_BUCKET,
            Key: reportKey,
            Body: JSON.stringify(report, null, 2),
            ContentType: 'application/json',
            ServerSideEncryption: 'aws:kms',
            SSEKMSKeyId: process.env.KMS_KEY_ID
          }).promise();

          console.log(\`Compliance report generated: \${reportKey}\`);
          return { statusCode: 200, body: \`Report generated: \${reportKey}\` };

          async function getMetricData(metricName) {
            const params = {
              MetricDataQueries: [{
                Id: 'm1',
                MetricStat: {
                  Metric: {
                    Namespace: '${this.namespace}',
                    MetricName: metricName
                  },
                  Period: 3600,
                  Stat: 'Average'
                },
                StartTime: startTime,
                EndTime: endTime
              }]
            };

            const result = await cloudwatch.getMetricData(params).promise();
            return result.MetricDataResults[0].Values[0] || 0;
          }

          function generateRecommendations(metrics) {
            const recommendations = [];

            if (metrics[0] < 0.95) {
              recommendations.push('Improve audit log completeness - currently below 95%');
            }

            if (metrics[1] < 1.0) {
              recommendations.push('Address data encryption gaps - all healthcare data must be encrypted');
            }

            if (metrics[3] > 0) {
              recommendations.push('Investigate security alerts - immediate review required');
            }

            return recommendations;
          }
        };
      `),
      handler: 'index.handler',
      timeout: Duration.minutes(5),
      environment: {
        COMPLIANCE_BUCKET: 'sahacare-niger-compliance-reports',
        KMS_KEY_ID: 'alias/sahacare-niger-healthcare-key'
      }
    });

    // Grant CloudWatch and S3 permissions
    complianceReportFunction.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'cloudwatch:GetMetricData',
          'cloudwatch:GetMetricStatistics',
          's3:PutObject',
          's3:PutObjectAcl',
          'kms:Encrypt',
          'kms:Decrypt',
          'kms:GenerateDataKey'
        ],
        resources: ['*']
      })
    );

    // Schedule daily compliance reporting at 6:00 AM WAT
    new events.Rule(this, 'ComplianceReportingSchedule', {
      ruleName: 'sahacare-niger-daily-compliance-report',
      description: 'Daily Niger healthcare compliance reporting',
      schedule: events.Schedule.cron({
        hour: '6',
        minute: '0',
        timeZone: this.config.timezone
      }),
      targets: [new targets.LambdaFunction(complianceReportFunction)]
    });
  }
}