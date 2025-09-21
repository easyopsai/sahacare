/**
 * AWS CDK Infrastructure Tests for SahaCare Niger Healthcare Platform.
 *
 * Comprehensive test suite for Niger healthcare infrastructure validation
 * including security, compliance, performance, and disaster recovery testing
 * with Niger-specific requirements and healthcare regulations.
 *
 * @fileoverview CDK infrastructure tests for Niger healthcare deployment
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Infrastructure validation and compliance verification
 */

import { App, Stack } from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as rds from 'aws-cdk-lib/aws-rds';
import { SahaCareNigerStack } from '../lib/sahacare-niger-stack';

describe('SahaCare Niger Healthcare Infrastructure', () => {
  let app: App;
  let stack: SahaCareNigerStack;
  let template: Template;

  beforeEach(() => {
    app = new App();
    stack = new SahaCareNigerStack(app, 'TestNigerHealthcareStack', {
      env: {
        account: '123456789012',
        region: 'af-south-1' // Africa (Cape Town) region for Niger healthcare
      }
    });
    template = Template.fromStack(stack);
  });

  describe('Niger Healthcare KMS Encryption', () => {
    it('should create KMS key for healthcare data encryption', () => {
      template.hasResourceProperties('AWS::KMS::Key', {
        Description: Match.stringLikeRegexp('.*Healthcare.*Encryption.*'),
        KeyUsage: 'ENCRYPT_DECRYPT',
        KeySpec: 'SYMMETRIC_DEFAULT',
        EnableKeyRotation: true
      });
    });

    it('should configure KMS key policy for healthcare services', () => {
      template.hasResourceProperties('AWS::KMS::Key', {
        KeyPolicy: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Effect: 'Allow',
              Principal: { AWS: Match.stringLikeRegexp('.*root.*') },
              Action: 'kms:*',
              Condition: {
                StringEquals: {
                  'kms:ViaService': Match.arrayWith([
                    Match.stringLikeRegexp('.*rds\\..*'),
                    Match.stringLikeRegexp('.*s3\\..*'),
                    Match.stringLikeRegexp('.*elasticache\\..*')
                  ])
                }
              }
            })
          ])
        }
      });
    });

    it('should enable annual key rotation for healthcare compliance', () => {
      template.hasResourceProperties('AWS::KMS::Key', {
        EnableKeyRotation: true
      });
    });
  });

  describe('Niger Healthcare VPC Configuration', () => {
    it('should create VPC with Niger-specific CIDR range', () => {
      template.hasResourceProperties('AWS::EC2::VPC', {
        CidrBlock: '10.0.0.0/16',
        EnableDnsHostnames: true,
        EnableDnsSupport: true
      });
    });

    it('should create multi-AZ subnets for high availability', () => {
      // Public subnets for NAT gateways
      template.resourceCountIs('AWS::EC2::Subnet', 9); // 3 AZs × 3 subnet types

      // Verify public subnets
      template.hasResourceProperties('AWS::EC2::Subnet', {
        MapPublicIpOnLaunch: false, // Security best practice
        AvailabilityZone: Match.anyValue()
      });
    });

    it('should configure VPC Flow Logs for security monitoring', () => {
      template.hasResourceProperties('AWS::EC2::FlowLog', {
        ResourceType: 'VPC',
        TrafficType: 'ALL',
        MaxAggregationInterval: 60 // 1 minute for security monitoring
      });
    });

    it('should create security groups for Niger telecom operators', () => {
      // USSD security group should allow Niger telecom CIDRs
      template.hasResourceProperties('AWS::EC2::SecurityGroup', {
        GroupDescription: Match.stringLikeRegexp('.*USSD.*telecom.*'),
        SecurityGroupIngress: Match.arrayWith([
          Match.objectLike({
            IpProtocol: 'tcp',
            FromPort: 443,
            ToPort: 443,
            CidrIp: Match.stringLikeRegexp('41\\.203\\..*') // Orange Niger
          })
        ])
      });
    });

    it('should create database security group with restricted access', () => {
      template.hasResourceProperties('AWS::EC2::SecurityGroup', {
        GroupDescription: Match.stringLikeRegexp('.*healthcare.*database.*'),
        SecurityGroupIngress: Match.arrayWith([
          Match.objectLike({
            IpProtocol: 'tcp',
            FromPort: 5432,
            ToPort: 5432,
            SourceSecurityGroupId: Match.anyValue()
          })
        ])
      });
    });

    it('should create payment security group for mobile money providers', () => {
      template.hasResourceProperties('AWS::EC2::SecurityGroup', {
        GroupDescription: Match.stringLikeRegexp('.*mobile.*money.*payment.*'),
        SecurityGroupIngress: Match.arrayWith([
          Match.objectLike({
            IpProtocol: 'tcp',
            FromPort: 443,
            ToPort: 443,
            CidrIp: Match.stringLikeRegexp('196\\.200\\..*') // Airtel Money Niger
          })
        ])
      });
    });
  });

  describe('Niger Healthcare Database Configuration', () => {
    it('should create PostgreSQL 15 database for healthcare data', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        Engine: 'postgres',
        EngineVersion: Match.stringLikeRegexp('15\\..*'),
        DBInstanceClass: 'db.t3.medium',
        AllocatedStorage: 100,
        MaxAllocatedStorage: 1000
      });
    });

    it('should enable encryption at rest with KMS', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        StorageEncrypted: true,
        KmsKeyId: Match.anyValue()
      });
    });

    it('should configure Multi-AZ for high availability', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        MultiAZ: true
      });
    });

    it('should enable automated backups with healthcare retention', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        BackupRetentionPeriod: 35, // Maximum RDS retention for compliance
        DeleteAutomatedBackups: false,
        DeletionProtection: true // Healthcare data protection
      });
    });

    it('should enable Performance Insights with encryption', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        EnablePerformanceInsights: true,
        PerformanceInsightsRetentionPeriod: 731, // Long-term retention
        PerformanceInsightsKMSKeyId: Match.anyValue()
      });
    });

    it('should configure CloudWatch logs export for audit', () => {
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        EnableCloudwatchLogsExports: ['postgresql']
      });
    });

    it('should create database parameter group for Niger optimization', () => {
      template.hasResourceProperties('AWS::RDS::DBParameterGroup', {
        Description: Match.stringLikeRegexp('.*Niger.*PostgreSQL.*2G.*'),
        Family: 'postgres15',
        Parameters: Match.objectLike({
          'log_statement': 'all', // Healthcare audit requirement
          'log_duration': 'on',
          'ssl': 'on'
        })
      });
    });

    it('should create database subnet group in isolated subnets', () => {
      template.hasResourceProperties('AWS::RDS::DBSubnetGroup', {
        DBSubnetGroupDescription: Match.stringLikeRegexp('.*healthcare.*isolated.*'),
        SubnetIds: Match.arrayWith([Match.anyValue()])
      });
    });
  });

  describe('Niger Healthcare Cache Configuration', () => {
    it('should create Redis cache for appointment slot management', () => {
      template.hasResourceProperties('AWS::ElastiCache::CacheCluster', {
        Engine: 'redis',
        EngineVersion: '7.0',
        CacheNodeType: 'cache.t3.micro',
        NumCacheNodes: 1
      });
    });

    it('should enable encryption in transit and at rest', () => {
      template.hasResourceProperties('AWS::ElastiCache::CacheCluster', {
        TransitEncryptionEnabled: true,
        AtRestEncryptionEnabled: true,
        KmsKeyId: Match.anyValue()
      });
    });

    it('should configure cache parameter group for Niger 2G optimization', () => {
      template.hasResourceProperties('AWS::ElastiCache::ParameterGroup', {
        CacheParameterGroupFamily: 'redis7.x',
        Description: Match.stringLikeRegexp('.*Niger.*Redis.*2G.*'),
        Properties: Match.objectLike({
          'timeout': '300', // 5 minutes for 2G stability
          'maxmemory-policy': 'allkeys-lru'
        })
      });
    });

    it('should create cache subnet group', () => {
      template.hasResourceProperties('AWS::ElastiCache::SubnetGroup', {
        Description: Match.stringLikeRegexp('.*healthcare.*cache.*private.*'),
        SubnetIds: Match.arrayWith([Match.anyValue()])
      });
    });

    it('should configure cache security group', () => {
      template.hasResourceProperties('AWS::EC2::SecurityGroup', {
        GroupDescription: Match.stringLikeRegexp('.*cache.*internal.*'),
        SecurityGroupIngress: Match.arrayWith([
          Match.objectLike({
            IpProtocol: 'tcp',
            FromPort: 6379,
            ToPort: 6379,
            CidrIp: '10.0.0.0/16' // VPC CIDR only
          })
        ])
      });
    });
  });

  describe('Niger Healthcare S3 Storage Configuration', () => {
    it('should create S3 bucket for healthcare documents', () => {
      template.hasResourceProperties('AWS::S3::Bucket', {
        BucketName: Match.stringLikeRegexp('.*sahacare.*niger.*healthcare.*'),
        VersioningConfiguration: {
          Status: 'Enabled'
        }
      });
    });

    it('should configure S3 encryption with KMS', () => {
      template.hasResourceProperties('AWS::S3::Bucket', {
        BucketEncryption: {
          ServerSideEncryptionConfiguration: [{
            ServerSideEncryptionByDefault: {
              SSEAlgorithm: 'aws:kms',
              KMSMasterKeyID: Match.anyValue()
            },
            BucketKeyEnabled: true
          }]
        }
      });
    });

    it('should block all public access for healthcare data', () => {
      template.hasResourceProperties('AWS::S3::Bucket', {
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true
        }
      });
    });

    it('should configure lifecycle policy for 7-year healthcare retention', () => {
      template.hasResourceProperties('AWS::S3::Bucket', {
        LifecycleConfiguration: {
          Rules: Match.arrayWith([
            Match.objectLike({
              Status: 'Enabled',
              Transitions: Match.arrayWith([
                Match.objectLike({
                  StorageClass: 'STANDARD_IA',
                  TransitionInDays: 30
                }),
                Match.objectLike({
                  StorageClass: 'GLACIER',
                  TransitionInDays: 90
                }),
                Match.objectLike({
                  StorageClass: 'DEEP_ARCHIVE',
                  TransitionInDays: 365
                })
              ]),
              ExpirationInDays: 2555 // 7 years + buffer
            })
          ])
        }
      });
    });

    it('should configure CORS for healthcare applications', () => {
      template.hasResourceProperties('AWS::S3::Bucket', {
        CorsConfiguration: {
          CorsRules: Match.arrayWith([
            Match.objectLike({
              AllowedHeaders: ['*'],
              AllowedMethods: ['GET', 'PUT', 'POST'],
              AllowedOrigins: Match.arrayWith([
                'https://sahacare.ne',
                'https://admin.sahacare.ne'
              ])
            })
          ])
        }
      });
    });
  });

  describe('AWS Secrets Manager Configuration', () => {
    it('should create Airtel Money credentials secret', () => {
      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'sahacare/niger/airtel-money',
        Description: Match.stringLikeRegexp('.*Airtel.*Money.*Niger.*healthcare.*'),
        KmsKeyId: Match.anyValue()
      });
    });

    it('should create Moov Money credentials secret', () => {
      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'sahacare/niger/moov-money',
        Description: Match.stringLikeRegexp('.*Moov.*Money.*Niger.*healthcare.*'),
        KmsKeyId: Match.anyValue()
      });
    });

    it('should create Orange SMS Gateway credentials secret', () => {
      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'sahacare/niger/orange-sms',
        Description: Match.stringLikeRegexp('.*Orange.*Niger.*SMS.*healthcare.*'),
        KmsKeyId: Match.anyValue()
      });
    });

    it('should create Niger USSD Gateway credentials secret', () => {
      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'sahacare/niger/ussd-gateway',
        Description: Match.stringLikeRegexp('.*Niger.*USSD.*99#.*appointment.*'),
        KmsKeyId: Match.anyValue()
      });
    });
  });

  describe('Lambda Functions for Healthcare Microservices', () => {
    it('should create USSD Gateway Lambda function', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'sahacare-niger-ussd-gateway',
        Description: Match.stringLikeRegexp('.*Niger.*USSD.*99#.*appointment.*'),
        Runtime: 'nodejs18.x',
        Timeout: 30, // Niger 2G network consideration
        MemorySize: 512
      });
    });

    it('should create Payment Domain Lambda function', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'sahacare-niger-payment-domain',
        Description: Match.stringLikeRegexp('.*Niger.*mobile.*money.*healthcare.*'),
        Runtime: 'nodejs18.x',
        Timeout: 60 // Payment processing timeout
      });
    });

    it('should create Communication Domain Lambda function', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'sahacare-niger-communication-domain',
        Description: Match.stringLikeRegexp('.*Niger.*healthcare.*SMS.*notification.*'),
        Runtime: 'nodejs18.x'
      });
    });

    it('should create Appointment Domain Lambda function', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'sahacare-niger-appointment-domain',
        Description: Match.stringLikeRegexp('.*Niger.*healthcare.*appointment.*management.*'),
        Runtime: 'nodejs18.x'
      });
    });

    it('should configure Lambda environment variables', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        Environment: {
          Variables: Match.objectLike({
            'NIGER_TIMEZONE': 'Africa/Niamey',
            'SUPPORTED_LANGUAGES': 'hausa,french',
            'NODE_ENV': 'production'
          })
        }
      });
    });

    it('should place Lambda functions in VPC private subnets', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        VpcConfig: {
          SubnetIds: Match.arrayWith([Match.anyValue()]),
          SecurityGroupIds: Match.arrayWith([Match.anyValue()])
        }
      });
    });
  });

  describe('API Gateway for Niger Telecom Integration', () => {
    it('should create REST API for Niger healthcare services', () => {
      template.hasResourceProperties('AWS::ApiGateway::RestApi', {
        Name: 'SahaCare Niger Healthcare API',
        Description: Match.stringLikeRegexp('.*Niger.*healthcare.*USSD.*mobile.*money.*')
      });
    });

    it('should configure CORS for healthcare applications', () => {
      template.hasResourceProperties('AWS::ApiGateway::RestApi', {
        Policy: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Effect: 'Allow',
              Principal: '*',
              Action: 'execute-api:Invoke',
              Condition: {
                IpAddress: {
                  'aws:SourceIp': Match.arrayWith([
                    '41.203.0.0/16',  // Orange Niger
                    '41.210.0.0/16',  // Airtel Niger
                    '196.200.0.0/16'  // Moov Niger
                  ])
                }
              }
            })
          ])
        }
      });
    });

    it('should configure deployment with Niger-specific settings', () => {
      template.hasResourceProperties('AWS::ApiGateway::Deployment', {
        RestApiId: Match.anyValue()
      });

      template.hasResourceProperties('AWS::ApiGateway::Stage', {
        StageName: 'prod',
        ThrottlingBurstLimit: 100, // Niger network capacity
        ThrottlingRateLimit: 50,
        MethodSettings: Match.arrayWith([
          Match.objectLike({
            LoggingLevel: 'INFO',
            DataTraceEnabled: true, // Healthcare audit requirement
            MetricsEnabled: true
          })
        ])
      });
    });
  });

  describe('Backup and Disaster Recovery Configuration', () => {
    it('should create backup vault with KMS encryption', () => {
      template.hasResourceProperties('AWS::Backup::BackupVault', {
        BackupVaultName: 'niger-healthcare-backup-vault',
        EncryptionKeyArn: Match.anyValue()
      });
    });

    it('should create backup plan with 7-year retention', () => {
      template.hasResourceProperties('AWS::Backup::BackupPlan', {
        BackupPlan: {
          BackupPlanName: 'niger-healthcare-7-year-retention',
          BackupPlanRule: Match.arrayWith([
            Match.objectLike({
              RuleName: 'DailyBackups',
              DeleteAfterDays: 2555, // 7 years
              ScheduleExpression: Match.stringLikeRegexp('.*cron.*')
            })
          ])
        }
      });
    });

    it('should configure backup selections for healthcare resources', () => {
      template.hasResourceProperties('AWS::Backup::BackupSelection', {
        BackupSelection: {
          SelectionName: Match.anyValue(),
          Resources: Match.arrayWith([
            Match.stringLikeRegexp('.*:rds:.*'), // Database
            Match.stringLikeRegexp('.*:s3:::.*') // S3 bucket
          ])
        }
      });
    });
  });

  describe('CloudWatch Monitoring and Alerting', () => {
    it('should create USSD response time alarm for Niger 2G limits', () => {
      template.hasResourceProperties('AWS::CloudWatch::Alarm', {
        AlarmName: 'Niger-USSD-Response-Time-Critical',
        AlarmDescription: Match.stringLikeRegexp('.*USSD.*Niger.*2G.*'),
        MetricName: 'USSDResponseTime',
        Namespace: 'SahaCare/Niger/Healthcare',
        Threshold: Match.anyValue(),
        ComparisonOperator: 'GreaterThanThreshold'
      });
    });

    it('should create mobile money payment failure alarm', () => {
      template.hasResourceProperties('AWS::CloudWatch::Alarm', {
        AlarmName: 'Niger-Mobile-Money-Payment-Failures',
        AlarmDescription: Match.stringLikeRegexp('.*mobile.*money.*Niger.*'),
        MetricName: 'PaymentFailureRate',
        ComparisonOperator: 'GreaterThanThreshold'
      });
    });

    it('should create database connection monitoring alarm', () => {
      template.hasResourceProperties('AWS::CloudWatch::Alarm', {
        AlarmName: 'Niger-Healthcare-Database-Connections',
        AlarmDescription: Match.stringLikeRegexp('.*database.*connection.*healthcare.*'),
        ComparisonOperator: 'GreaterThanThreshold'
      });
    });

    it('should create cache hit rate monitoring alarm', () => {
      template.hasResourceProperties('AWS::CloudWatch::Alarm', {
        AlarmName: 'Niger-Healthcare-Cache-Hit-Rate-Low',
        AlarmDescription: Match.stringLikeRegexp('.*cache.*hit.*rate.*appointment.*'),
        ComparisonOperator: 'LessThanThreshold'
      });
    });
  });

  describe('Compliance and Audit Logging', () => {
    it('should create audit log group with infinite retention', () => {
      template.hasResourceProperties('AWS::Logs::LogGroup', {
        LogGroupName: '/sahacare/niger/healthcare/audit',
        RetentionInDays: Match.absent() // Infinite retention for healthcare compliance
      });
    });

    it('should create access log group with appropriate retention', () => {
      template.hasResourceProperties('AWS::Logs::LogGroup', {
        LogGroupName: '/sahacare/niger/healthcare/access',
        RetentionInDays: 731 // 2 years
      });
    });

    it('should create metric filters for compliance monitoring', () => {
      template.hasResourceProperties('AWS::Logs::MetricFilter', {
        LogGroupName: Match.anyValue(),
        FilterPattern: Match.stringLikeRegexp('.*PATIENT_DATA_ACCESS.*'),
        MetricTransformations: Match.arrayWith([
          Match.objectLike({
            MetricNamespace: 'SahaCare/Niger/Compliance',
            MetricName: 'PatientDataAccess',
            MetricValue: '1'
          })
        ])
      });
    });

    it('should create CloudWatch dashboard for Niger operations', () => {
      template.hasResourceProperties('AWS::CloudWatch::Dashboard', {
        DashboardName: 'SahaCare-Niger-Healthcare-Operations',
        DashboardBody: Match.stringLikeRegexp('.*USSD.*Niger.*mobile.*money.*')
      });
    });
  });

  describe('SNS Topics for Niger Healthcare Alerting', () => {
    it('should create healthcare alerting topic', () => {
      template.hasResourceProperties('AWS::SNS::Topic', {
        TopicName: 'sahacare-niger-healthcare-alerts',
        DisplayName: 'SahaCare Niger Healthcare System Alerts',
        KmsMasterKeyId: Match.anyValue()
      });
    });
  });

  describe('Security and Compliance Validation', () => {
    it('should ensure all storage resources use KMS encryption', () => {
      // RDS encryption
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        StorageEncrypted: true
      });

      // S3 encryption
      template.hasResourceProperties('AWS::S3::Bucket', {
        BucketEncryption: {
          ServerSideEncryptionConfiguration: Match.arrayWith([
            Match.objectLike({
              ServerSideEncryptionByDefault: {
                SSEAlgorithm: 'aws:kms'
              }
            })
          ])
        }
      });

      // ElastiCache encryption
      template.hasResourceProperties('AWS::ElastiCache::CacheCluster', {
        AtRestEncryptionEnabled: true,
        TransitEncryptionEnabled: true
      });
    });

    it('should ensure no public access to healthcare resources', () => {
      // S3 public access blocked
      template.hasResourceProperties('AWS::S3::Bucket', {
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true
        }
      });

      // Database in private subnets only
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        PubliclyAccessible: Match.absent() // Should not be set to true
      });
    });

    it('should ensure healthcare data retention compliance', () => {
      // Database deletion protection
      template.hasResourceProperties('AWS::RDS::DBInstance', {
        DeletionProtection: true
      });

      // S3 lifecycle with 7-year retention
      template.hasResourceProperties('AWS::S3::Bucket', {
        LifecycleConfiguration: {
          Rules: Match.arrayWith([
            Match.objectLike({
              ExpirationInDays: 2555 // 7 years minimum
            })
          ])
        }
      });

      // Backup retention
      template.hasResourceProperties('AWS::Backup::BackupPlan', {
        BackupPlan: {
          BackupPlanRule: Match.arrayWith([
            Match.objectLike({
              DeleteAfterDays: 2555
            })
          ])
        }
      });
    });

    it('should tag all resources for Niger compliance tracking', () => {
      // VPC should have compliance tags (applied via aspects)
      template.hasResourceProperties('AWS::EC2::VPC', {
        Tags: Match.arrayWith([
          Match.objectLike({
            Key: 'NigerDataResidency',
            Value: 'Compliant'
          }),
          Match.objectLike({
            Key: 'HealthcareRegulation',
            Value: 'Niger-Ministry-of-Health-Approved'
          })
        ])
      });
    });
  });

  describe('Performance Optimization for Niger 2G Networks', () => {
    it('should configure Lambda functions for Niger performance', () => {
      template.hasResourceProperties('AWS::Lambda::Function', {
        Timeout: Match.anyOf(30, 60), // Appropriate timeouts for 2G
        MemorySize: 512 // Balanced performance/cost
      });
    });

    it('should configure API Gateway throttling for Niger capacity', () => {
      template.hasResourceProperties('AWS::ApiGateway::Stage', {
        ThrottlingBurstLimit: 100,
        ThrottlingRateLimit: 50
      });
    });

    it('should configure database for Niger optimization', () => {
      template.hasResourceProperties('AWS::RDS::DBParameterGroup', {
        Parameters: Match.objectLike({
          'maintenance_work_mem': '256MB',
          'effective_cache_size': '1GB'
        })
      });
    });

    it('should configure cache for 2G optimization', () => {
      template.hasResourceProperties('AWS::ElastiCache::ParameterGroup', {
        Properties: Match.objectLike({
          'timeout': '300', // 5 minutes for 2G stability
          'maxmemory-policy': 'allkeys-lru'
        })
      });
    });
  });
});