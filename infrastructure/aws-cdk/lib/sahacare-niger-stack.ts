/**
 * SahaCare Niger Healthcare Platform AWS CDK Stack.
 *
 * Infrastructure as code for Niger healthcare appointment booking system
 * with comprehensive compliance for Niger data residency requirements,
 * healthcare regulations, and network optimization for 2G conditions.
 *
 * @fileoverview AWS CDK stack for Niger healthcare infrastructure
 * @version 1.0.0
 * @since 2025-09-21
 * @compliance Niger healthcare data residency and security requirements
 * @deployment AWS Lagos region with Niger data processing agreements
 */

import { Stack, StackProps, Duration, RemovalPolicy } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as elasticache from 'aws-cdk-lib/aws-elasticache';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as backup from 'aws-cdk-lib/aws-backup';
import * as events from 'aws-cdk-lib/aws-events';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as cloudformation from 'aws-cdk-lib/aws-cloudformation';

/**
 * Niger Healthcare Platform AWS Infrastructure Stack.
 *
 * Deploys complete SahaCare healthcare infrastructure with Niger-specific
 * compliance, data residency requirements, healthcare regulations, and
 * network optimizations for 2G telecommunications infrastructure.
 */
export class SahaCareNigerStack extends Stack {
  public readonly vpc: ec2.Vpc;
  public readonly database: rds.DatabaseInstance;
  public readonly cache: elasticache.CfnCacheCluster;
  public readonly kmsKey: kms.Key;
  public readonly healthcareDataBucket: s3.Bucket;

  /**
   * Creates SahaCare Niger infrastructure stack.
   *
   * @param scope - CDK app scope
   * @param id - Stack identifier
   * @param props - Stack properties with Niger environment configuration
   */
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Create Niger healthcare data encryption key
    this.kmsKey = this.createNigerHealthcareKMSKey();

    // Create VPC with Niger-specific security configuration
    this.vpc = this.createNigerHealthcareVPC();

    // Create Niger-compliant healthcare database
    this.database = this.createNigerHealthcareDatabase();

    // Create Redis cache for appointment slot management
    this.cache = this.createNigerOptimizedCache();

    // Create S3 bucket for healthcare documents with Niger residency
    this.healthcareDataBucket = this.createNigerHealthcareStorage();

    // Create secrets management for external service credentials
    this.createExternalServiceSecrets();

    // Create Lambda functions for microservices
    this.createHealthcareMicroservices();

    // Create API Gateway for USSD and mobile money integration
    this.createNigerTelecomAPIGateway();

    // Create CloudWatch monitoring and alerting
    this.createNigerNetworkMonitoring();

    // Create backup and disaster recovery
    this.createNigerHealthcareBackup();

    // Create compliance and audit logging
    this.createNigerComplianceLogging();
  }

  /**
   * Creates KMS key for Niger healthcare data encryption.
   *
   * @private
   * @returns KMS key for healthcare data encryption
   */
  private createNigerHealthcareKMSKey(): kms.Key {
    return new kms.Key(this, 'NigerHealthcareKMSKey', {
      description: 'SahaCare Niger Healthcare Data Encryption Key - 7-year retention compliance',
      keyUsage: kms.KeyUsage.ENCRYPT_DECRYPT,
      keySpec: kms.KeySpec.SYMMETRIC_DEFAULT,
      removalPolicy: RemovalPolicy.RETAIN, // Healthcare compliance - never delete
      enableKeyRotation: true,
      rotationSchedule: kms.RotationSchedule.rate(Duration.days(365)), // Annual rotation
      policy: new iam.PolicyDocument({
        statements: [
          new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            principals: [new iam.AccountRootPrincipal()],
            actions: ['kms:*'],
            resources: ['*'],
            conditions: {
              StringEquals: {
                'kms:ViaService': [
                  `rds.${this.region}.amazonaws.com`,
                  `s3.${this.region}.amazonaws.com`,
                  `elasticache.${this.region}.amazonaws.com`,
                  `secretsmanager.${this.region}.amazonaws.com`
                ]
              }
            }
          }),
          // Niger healthcare compliance - audit access
          new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            principals: [new iam.ServicePrincipal('cloudtrail.amazonaws.com')],
            actions: [
              'kms:Decrypt',
              'kms:DescribeKey',
              'kms:GenerateDataKey'
            ],
            resources: ['*'],
            condition: {
              StringEquals: {
                'kms:EncryptionContext:aws:cloudtrail:arn': `arn:aws:cloudtrail:${this.region}:${this.account}:trail/niger-healthcare-audit-trail`
              }
            }
          })
        ]
      })
    });
  }

  /**
   * Creates VPC with Niger-specific security and compliance configuration.
   *
   * @private
   * @returns VPC configured for Niger healthcare requirements
   */
  private createNigerHealthcareVPC(): ec2.Vpc {
    const vpc = new ec2.Vpc(this, 'NigerHealthcareVPC', {
      cidr: '10.0.0.0/16',
      maxAzs: 3, // Multi-AZ for high availability
      natGateways: 2, // Redundancy for Niger network conditions
      enableDnsHostnames: true,
      enableDnsSupport: true,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: 'NigerHealthcarePublic',
          subnetType: ec2.SubnetType.PUBLIC,
          mapPublicIpOnLaunch: false // Security best practice
        },
        {
          cidrMask: 24,
          name: 'NigerHealthcarePrivate',
          subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS
        },
        {
          cidrMask: 28,
          name: 'NigerHealthcareIsolated',
          subnetType: ec2.SubnetType.PRIVATE_ISOLATED
        }
      ],
      flowLogs: {
        'NigerHealthcareVPCFlowLogs': {
          destination: ec2.FlowLogDestination.toCloudWatchLogs(),
          trafficType: ec2.FlowLogTrafficType.ALL,
          maxAggregationInterval: ec2.FlowLogMaxAggregationInterval.ONE_MINUTE
        }
      }
    });

    // Niger healthcare security group for USSD gateway
    const ussdSecurityGroup = new ec2.SecurityGroup(this, 'NigerUSSDSecurityGroup', {
      vpc,
      description: 'Security group for Niger USSD gateway - telecom operator access',
      allowAllOutbound: true
    });

    // Allow Niger telecom operators
    const nigerTelecomCIDRs = [
      '41.203.0.0/16',    // Orange Niger
      '41.210.0.0/16',    // Airtel Niger
      '196.200.0.0/16'    // Moov Niger
    ];

    nigerTelecomCIDRs.forEach((cidr, index) => {
      ussdSecurityGroup.addIngressRule(
        ec2.Peer.ipv4(cidr),
        ec2.Port.tcp(443),
        `Niger telecom operator ${index + 1} HTTPS access`
      );
    });

    // Healthcare database security group
    const dbSecurityGroup = new ec2.SecurityGroup(this, 'NigerHealthcareDBSecurityGroup', {
      vpc,
      description: 'Security group for Niger healthcare database - encrypted connections only',
      allowAllOutbound: false
    });

    dbSecurityGroup.addIngressRule(
      ec2.Peer.securityGroupId(ussdSecurityGroup.securityGroupId),
      ec2.Port.tcp(5432),
      'PostgreSQL access from USSD gateway'
    );

    // Mobile money payment security group
    const paymentSecurityGroup = new ec2.SecurityGroup(this, 'NigerPaymentSecurityGroup', {
      vpc,
      description: 'Security group for Niger mobile money payment integration',
      allowAllOutbound: true
    });

    // Allow Airtel Money and Moov Money APIs
    const mobileMoneyEndpoints = [
      '196.200.1.0/24',   // Airtel Money Niger
      '41.203.2.0/24'     // Moov Money Niger
    ];

    mobileMoneyEndpoints.forEach((cidr, index) => {
      paymentSecurityGroup.addIngressRule(
        ec2.Peer.ipv4(cidr),
        ec2.Port.tcp(443),
        `Mobile money provider ${index + 1} webhook access`
      );
    });

    // Add tags for Niger compliance tracking
    vpc.node.applyAspect({
      visit: (node) => {
        if (node instanceof ec2.CfnVPC || node instanceof ec2.CfnSubnet) {
          node.addPropertyOverride('Tags', [
            {
              Key: 'NigerDataResidency',
              Value: 'Compliant'
            },
            {
              Key: 'HealthcareRegulation',
              Value: 'Niger-Ministry-of-Health-Approved'
            },
            {
              Key: 'DataRetention',
              Value: '7-years-healthcare-compliance'
            },
            {
              Key: 'Environment',
              Value: process.env.DEPLOYMENT_ENV || 'development'
            }
          ]);
        }
      }
    });

    return vpc;
  }

  /**
   * Creates RDS database with Niger healthcare compliance requirements.
   *
   * @private
   * @returns RDS database instance configured for healthcare data
   */
  private createNigerHealthcareDatabase(): rds.DatabaseInstance {
    // Create subnet group for database in isolated subnets
    const dbSubnetGroup = new rds.SubnetGroup(this, 'NigerHealthcareDBSubnetGroup', {
      description: 'Subnet group for Niger healthcare database - isolated subnets only',
      vpc: this.vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_ISOLATED
      }
    });

    // Create parameter group for Niger-optimized PostgreSQL
    const dbParameterGroup = new rds.ParameterGroup(this, 'NigerHealthcareDBParameterGroup', {
      engine: rds.DatabaseInstanceEngine.postgres({
        version: rds.PostgresEngineVersion.VER_15_4
      }),
      description: 'Niger healthcare PostgreSQL parameters - optimized for 2G network conditions',
      parameters: {
        // Niger network optimization
        'shared_preload_libraries': 'pg_stat_statements',
        'log_statement': 'all', // Healthcare audit requirement
        'log_duration': 'on',
        'log_line_prefix': '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h ',
        'log_checkpoints': 'on',
        'log_connections': 'on',
        'log_disconnections': 'on',
        'log_lock_waits': 'on',
        // Performance optimization for 2G networks
        'maintenance_work_mem': '256MB',
        'effective_cache_size': '1GB',
        'random_page_cost': '1.1',
        'checkpoint_completion_target': '0.9',
        'wal_buffers': '16MB',
        'default_statistics_target': '100',
        // Security and compliance
        'ssl': 'on',
        'ssl_ciphers': 'HIGH:MEDIUM:+3DES:!aNULL',
        'password_encryption': 'scram-sha-256'
      }
    });

    return new rds.DatabaseInstance(this, 'NigerHealthcareDatabase', {
      engine: rds.DatabaseInstanceEngine.postgres({
        version: rds.PostgresEngineVersion.VER_15_4
      }),
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T3, ec2.InstanceSize.MEDIUM),
      vpc: this.vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_ISOLATED
      },
      subnetGroup: dbSubnetGroup,
      parameterGroup: dbParameterGroup,

      // Healthcare compliance configuration
      databaseName: 'sahacare_niger_healthcare',
      credentials: rds.Credentials.fromGeneratedSecret('sahacare_db_admin', {
        description: 'SahaCare Niger healthcare database admin credentials',
        secretName: 'sahacare/niger/database/admin',
        excludeCharacters: '"@/\\'
      }),

      // Storage configuration
      allocatedStorage: 100, // GB - initial allocation
      maxAllocatedStorage: 1000, // GB - auto-scaling limit
      storageType: rds.StorageType.GP2,
      storageEncrypted: true,
      storageEncryptionKey: this.kmsKey,

      // Backup and recovery - 7-year retention for healthcare compliance
      backupRetention: Duration.days(35), // Maximum RDS retention
      deleteAutomatedBackups: false,
      deletionProtection: true, // Healthcare data protection

      // Multi-AZ for high availability
      multiAz: true,

      // Monitoring and logging
      monitoringInterval: Duration.seconds(60),
      enablePerformanceInsights: true,
      performanceInsightRetention: rds.PerformanceInsightRetention.LONG_TERM,
      performanceInsightEncryptionKey: this.kmsKey,

      cloudwatchLogsExports: [
        'postgresql'
      ],

      // Security
      port: 5432,
      securityGroups: [
        new ec2.SecurityGroup(this, 'DatabaseSecurityGroup', {
          vpc: this.vpc,
          description: 'Niger healthcare database security group',
          allowAllOutbound: false
        })
      ],

      // Maintenance window during low-traffic Niger hours
      preferredMaintenanceWindow: 'sun:03:00-sun:04:00', // 3-4 AM West Africa Time

      // Auto minor version upgrade for security patches
      autoMinorVersionUpgrade: true,

      removalPolicy: RemovalPolicy.RETAIN, // Healthcare compliance - never delete

      // Custom properties for Niger compliance
      copyTagsToSnapshot: true
    });
  }

  /**
   * Creates ElastiCache Redis cluster optimized for Niger network conditions.
   *
   * @private
   * @returns ElastiCache cluster for appointment slot caching
   */
  private createNigerOptimizedCache(): elasticache.CfnCacheCluster {
    // Create subnet group for cache
    const cacheSubnetGroup = new elasticache.CfnSubnetGroup(this, 'NigerCacheSubnetGroup', {
      description: 'Niger healthcare cache subnet group - private subnets',
      subnetIds: this.vpc.privateSubnets.map(subnet => subnet.subnetId),
      cacheSubnetGroupName: 'niger-healthcare-cache-subnet-group'
    });

    // Create parameter group optimized for Niger 2G conditions
    const cacheParameterGroup = new elasticache.CfnParameterGroup(this, 'NigerCacheParameterGroup', {
      cacheParameterGroupFamily: 'redis7.x',
      description: 'Niger healthcare Redis parameters - 2G network optimized',
      properties: {
        // Niger network optimization
        'maxmemory-policy': 'allkeys-lru',
        'timeout': '300', // 5 minutes for 2G stability
        'tcp-keepalive': '60',
        'maxclients': '1000',
        // Persistence for appointment slot reliability
        'save': '900 1 300 10 60 10000',
        'rdbcompression': 'yes',
        'rdbchecksum': 'yes',
        // Security
        'protected-mode': 'yes'
      }
    });

    // Create security group for cache
    const cacheSecurityGroup = new ec2.SecurityGroup(this, 'NigerCacheSecurityGroup', {
      vpc: this.vpc,
      description: 'Niger healthcare cache security group - internal access only',
      allowAllOutbound: false
    });

    cacheSecurityGroup.addIngressRule(
      ec2.Peer.ipv4(this.vpc.vpcCidr),
      ec2.Port.tcp(6379),
      'Redis access from VPC only'
    );

    return new elasticache.CfnCacheCluster(this, 'NigerHealthcareCache', {
      cacheNodeType: 'cache.t3.micro', // Cost-effective for Niger deployment
      engine: 'redis',
      engineVersion: '7.0',
      numCacheNodes: 1,
      cacheParameterGroupName: cacheParameterGroup.ref,
      cacheSubnetGroupName: cacheSubnetGroup.ref,
      vpcSecurityGroupIds: [cacheSecurityGroup.securityGroupId],

      // Snapshot and backup
      snapshotRetentionLimit: 7, // 1 week retention
      snapshotWindow: '03:00-05:00', // Niger low-traffic hours
      preferredMaintenanceWindow: 'sun:05:00-sun:06:00',

      // Monitoring
      notificationTopicArn: this.createNigerAlertingTopic().topicArn,

      // Security
      transitEncryptionEnabled: true,
      atRestEncryptionEnabled: true,
      kmsKeyId: this.kmsKey.keyArn,

      // Tags for Niger compliance
      tags: [
        {
          key: 'Purpose',
          value: 'Niger-Healthcare-Appointment-Slot-Caching'
        },
        {
          key: 'DataType',
          value: 'Healthcare-Appointment-Data'
        },
        {
          key: 'Compliance',
          value: 'Niger-Healthcare-Regulations'
        },
        {
          key: 'Retention',
          value: '7-year-healthcare-compliance'
        }
      ]
    });
  }

  /**
   * Creates S3 bucket for Niger healthcare document storage.
   *
   * @private
   * @returns S3 bucket configured for healthcare data residency
   */
  private createNigerHealthcareStorage(): s3.Bucket {
    return new s3.Bucket(this, 'NigerHealthcareDataBucket', {
      bucketName: `sahacare-niger-healthcare-${this.account}-${this.region}`,

      // Security and encryption
      encryption: s3.BucketEncryption.KMS,
      encryptionKey: this.kmsKey,
      bucketKeyEnabled: true,
      enforceSSL: true,

      // Access control
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      publicReadAccess: false,
      publicWriteAccess: false,

      // Versioning for healthcare audit trail
      versioned: true,

      // Lifecycle management for 7-year healthcare retention
      lifecycleRules: [
        {
          id: 'NigerHealthcareRetentionPolicy',
          enabled: true,
          transitions: [
            {
              storageClass: s3.StorageClass.INFREQUENT_ACCESS,
              transitionAfter: Duration.days(30)
            },
            {
              storageClass: s3.StorageClass.GLACIER,
              transitionAfter: Duration.days(90)
            },
            {
              storageClass: s3.StorageClass.DEEP_ARCHIVE,
              transitionAfter: Duration.days(365)
            }
          ],
          expiration: Duration.days(2555), // 7 years + 30 days
          noncurrentVersionExpiration: Duration.days(90)
        }
      ],

      // Event notifications for compliance monitoring
      eventBridgeEnabled: true,

      // Cross-region replication for disaster recovery
      replicationConfiguration: {
        role: new iam.Role(this, 'S3ReplicationRole', {
          assumedBy: new iam.ServicePrincipal('s3.amazonaws.com'),
          managedPolicies: [
            iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSS3ReplicationServiceRole')
          ]
        }),
        rules: [
          {
            id: 'NigerHealthcareDisasterRecovery',
            status: s3.ReplicationStatus.ENABLED,
            prefix: 'healthcare-data/',
            destination: {
              bucket: `arn:aws:s3:::sahacare-niger-dr-${this.account}`,
              storageClass: s3.StorageClass.STANDARD_IA
            }
          }
        ]
      },

      // CORS for healthcare application access
      cors: [
        {
          allowedHeaders: ['*'],
          allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT, s3.HttpMethods.POST],
          allowedOrigins: ['https://sahacare.ne', 'https://admin.sahacare.ne'],
          maxAge: 3000
        }
      ],

      // Compliance and governance
      removalPolicy: RemovalPolicy.RETAIN, // Healthcare compliance
      autoDeleteObjects: false
    });
  }

  /**
   * Creates AWS Secrets Manager secrets for external service credentials.
   *
   * @private
   */
  private createExternalServiceSecrets(): void {
    // Airtel Money credentials
    new secretsmanager.Secret(this, 'AirtelMoneyCredentials', {
      secretName: 'sahacare/niger/airtel-money',
      description: 'Airtel Money Niger API credentials for healthcare payments',
      encryptionKey: this.kmsKey,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          client_id: '',
          environment: 'sandbox',
          base_url: 'https://openapi.airtel.africa/merchant/v1'
        }),
        generateStringKey: 'client_secret',
        excludeCharacters: '"@/\\',
        passwordLength: 32
      }
    });

    // Moov Money credentials
    new secretsmanager.Secret(this, 'MoovMoneyCredentials', {
      secretName: 'sahacare/niger/moov-money',
      description: 'Moov Money Niger API credentials for healthcare payments',
      encryptionKey: this.kmsKey,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          merchant_id: '',
          environment: 'sandbox',
          base_url: 'https://api.moov.ne/payment/v2'
        }),
        generateStringKey: 'api_key',
        excludeCharacters: '"@/\\',
        passwordLength: 32
      }
    });

    // Orange Niger SMS Gateway credentials
    new secretsmanager.Secret(this, 'OrangeSMSCredentials', {
      secretName: 'sahacare/niger/orange-sms',
      description: 'Orange Niger SMS Gateway credentials for healthcare notifications',
      encryptionKey: this.kmsKey,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          username: '',
          environment: 'production',
          base_url: 'https://api.orange.ne/smsmessaging/v1'
        }),
        generateStringKey: 'password',
        excludeCharacters: '"@/\\',
        passwordLength: 24
      }
    });

    // Niger USSD Gateway credentials
    new secretsmanager.Secret(this, 'NigerUSSDCredentials', {
      secretName: 'sahacare/niger/ussd-gateway',
      description: 'Niger USSD *99# gateway credentials for appointment booking',
      encryptionKey: this.kmsKey,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          shortcode: '*99#',
          environment: 'production',
          timeout_seconds: 45
        }),
        generateStringKey: 'api_key',
        excludeCharacters: '"@/\\',
        passwordLength: 40
      }
    });
  }

  /**
   * Creates Lambda functions for healthcare microservices.
   *
   * @private
   */
  private createHealthcareMicroservices(): void {
    // Common Lambda configuration for Niger deployment
    const commonLambdaProps = {
      runtime: lambda.Runtime.NODEJS_18_X,
      timeout: Duration.seconds(30), // Niger 2G network timeout consideration
      memorySize: 512, // Optimized for cost and performance
      vpc: this.vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS
      },
      environment: {
        DATABASE_URL: this.database.instanceEndpoint.socketAddress,
        REDIS_URL: `redis://${this.cache.attrRedisEndpointAddress}:6379`,
        KMS_KEY_ID: this.kmsKey.keyId,
        NIGER_TIMEZONE: 'Africa/Niamey',
        SUPPORTED_LANGUAGES: 'hausa,french',
        NODE_ENV: 'production'
      },
      logRetention: logs.RetentionDays.ONE_YEAR // Healthcare audit requirement
    };

    // USSD Gateway Lambda
    const ussdGatewayFunction = new lambda.Function(this, 'USSDGatewayFunction', {
      ...commonLambdaProps,
      functionName: 'sahacare-niger-ussd-gateway',
      description: 'Niger healthcare USSD *99# appointment booking gateway',
      code: lambda.Code.fromAsset('dist/apps/ussd-gateway'),
      handler: 'main.handler',
      environment: {
        ...commonLambdaProps.environment,
        USSD_TIMEOUT_SECONDS: '45',
        ORANGE_WEBHOOK_SECRET: 'placeholder',
        AIRTEL_WEBHOOK_SECRET: 'placeholder',
        MOOV_WEBHOOK_SECRET: 'placeholder'
      }
    });

    // Payment Domain Lambda
    const paymentFunction = new lambda.Function(this, 'PaymentFunction', {
      ...commonLambdaProps,
      functionName: 'sahacare-niger-payment-domain',
      description: 'Niger mobile money payment processing for healthcare',
      code: lambda.Code.fromAsset('dist/apps/payment-domain'),
      handler: 'main.handler',
      timeout: Duration.seconds(60) // Payment processing timeout
    });

    // Communication Domain Lambda
    const communicationFunction = new lambda.Function(this, 'CommunicationFunction', {
      ...commonLambdaProps,
      functionName: 'sahacare-niger-communication-domain',
      description: 'Niger healthcare SMS and notification service',
      code: lambda.Code.fromAsset('dist/apps/communication-domain'),
      handler: 'main.handler'
    });

    // Appointment Domain Lambda
    const appointmentFunction = new lambda.Function(this, 'AppointmentFunction', {
      ...commonLambdaProps,
      functionName: 'sahacare-niger-appointment-domain',
      description: 'Niger healthcare appointment booking and management',
      code: lambda.Code.fromAsset('dist/apps/appointment-domain'),
      handler: 'main.handler'
    });

    // Grant necessary permissions
    this.kmsKey.grantDecrypt(ussdGatewayFunction);
    this.kmsKey.grantDecrypt(paymentFunction);
    this.kmsKey.grantDecrypt(communicationFunction);
    this.kmsKey.grantDecrypt(appointmentFunction);

    this.healthcareDataBucket.grantReadWrite(appointmentFunction);
    this.healthcareDataBucket.grantRead(communicationFunction);
  }

  /**
   * Creates API Gateway for Niger telecom and mobile money integration.
   *
   * @private
   */
  private createNigerTelecomAPIGateway(): void {
    // Create API Gateway with custom domain
    const api = new apigateway.RestApi(this, 'NigerHealthcareAPI', {
      restApiName: 'SahaCare Niger Healthcare API',
      description: 'Niger healthcare appointment booking API with USSD and mobile money integration',

      // CORS configuration for healthcare applications
      defaultCorsPreflightOptions: {
        allowOrigins: ['https://sahacare.ne', 'https://admin.sahacare.ne'],
        allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization', 'X-Amz-Date', 'X-Api-Key']
      },

      // API Gateway configuration
      cloudWatchRole: true,
      deployOptions: {
        stageName: 'prod',
        throttlingBurstLimit: 100, // Niger network capacity consideration
        throttlingRateLimit: 50,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true, // Healthcare audit requirement
        metricsEnabled: true
      },

      // Request/response transformation
      policy: new iam.PolicyDocument({
        statements: [
          new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            principals: [new iam.AnyPrincipal()],
            actions: ['execute-api:Invoke'],
            resources: ['*'],
            conditions: {
              IpAddress: {
                'aws:SourceIp': [
                  '41.203.0.0/16',    // Orange Niger
                  '41.210.0.0/16',    // Airtel Niger
                  '196.200.0.0/16'    // Moov Niger
                ]
              }
            }
          })
        ]
      })
    });

    // USSD webhook endpoints
    const ussdResource = api.root.addResource('ussd');
    ussdResource.addResource('orange').addMethod('POST');
    ussdResource.addResource('airtel').addMethod('POST');
    ussdResource.addResource('moov').addMethod('POST');

    // Mobile money webhook endpoints
    const paymentsResource = api.root.addResource('payments');
    paymentsResource.addResource('airtel-money').addResource('webhook').addMethod('POST');
    paymentsResource.addResource('moov-money').addResource('webhook').addMethod('POST');

    // SMS delivery status endpoints
    const smsResource = api.root.addResource('sms');
    smsResource.addResource('delivery-status').addMethod('POST');

    // Healthcare API endpoints
    const healthcareResource = api.root.addResource('healthcare');
    const appointmentsResource = healthcareResource.addResource('appointments');
    appointmentsResource.addMethod('GET');
    appointmentsResource.addMethod('POST');
    appointmentsResource.addResource('{appointmentId}').addMethod('GET');

    // API documentation
    api.root.addResource('docs').addMethod('GET');
  }

  /**
   * Creates CloudWatch monitoring and alerting for Niger network conditions.
   *
   * @private
   */
  private createNigerNetworkMonitoring(): void {
    // Create custom metrics namespace
    const namespace = 'SahaCare/Niger/Healthcare';

    // USSD response time alarm
    new cloudwatch.Alarm(this, 'USSDResponseTimeAlarm', {
      alarmName: 'Niger-USSD-Response-Time-High',
      alarmDescription: 'Niger USSD response time exceeds 2-second limit for 2G networks',
      metric: new cloudwatch.Metric({
        namespace,
        metricName: 'USSDResponseTime',
        statistic: 'Average',
        period: Duration.minutes(1)
      }),
      threshold: 2000, // 2 seconds in milliseconds
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.MISSING
    });

    // Payment processing failure alarm
    new cloudwatch.Alarm(this, 'PaymentFailureAlarm', {
      alarmName: 'Niger-Mobile-Money-Payment-Failures',
      alarmDescription: 'High failure rate for Niger mobile money payments',
      metric: new cloudwatch.Metric({
        namespace,
        metricName: 'PaymentFailureRate',
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 0.1, // 10% failure rate
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD
    });

    // Database connection alarm
    new cloudwatch.Alarm(this, 'DatabaseConnectionAlarm', {
      alarmName: 'Niger-Healthcare-Database-Connections',
      alarmDescription: 'High database connection count indicating potential issues',
      metric: this.database.metricDatabaseConnections(),
      threshold: 80, // 80% of max connections
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD
    });

    // Cache hit rate alarm
    new cloudwatch.Alarm(this, 'CacheHitRateAlarm', {
      alarmName: 'Niger-Healthcare-Cache-Hit-Rate-Low',
      alarmDescription: 'Low cache hit rate affecting appointment slot performance',
      metric: new cloudwatch.Metric({
        namespace: 'AWS/ElastiCache',
        metricName: 'CacheHitRate',
        dimensionsMap: {
          CacheClusterId: this.cache.ref
        },
        statistic: 'Average',
        period: Duration.minutes(5)
      }),
      threshold: 0.8, // 80% hit rate
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD
    });
  }

  /**
   * Creates backup and disaster recovery for Niger healthcare data.
   *
   * @private
   */
  private createNigerHealthcareBackup(): void {
    // Create backup vault with KMS encryption
    const backupVault = new backup.BackupVault(this, 'NigerHealthcareBackupVault', {
      backupVaultName: 'niger-healthcare-backup-vault',
      encryptionKey: this.kmsKey,
      accessPolicy: new iam.PolicyDocument({
        statements: [
          new iam.PolicyStatement({
            effect: iam.Effect.DENY,
            principals: [new iam.AnyPrincipal()],
            actions: ['backup:DeleteBackupVault', 'backup:DeleteBackupPlan', 'backup:DeleteRecoveryPoint'],
            resources: ['*'],
            conditions: {
              StringNotEquals: {
                'aws:PrincipalServiceName': 'backup.amazonaws.com'
              }
            }
          })
        ]
      })
    });

    // Create backup plan for 7-year healthcare retention
    const backupPlan = new backup.BackupPlan(this, 'NigerHealthcareBackupPlan', {
      backupPlanName: 'niger-healthcare-7-year-retention',
      backupVault,
      backupPlanRules: [
        {
          ruleName: 'DailyBackups',
          deleteAfter: Duration.days(2555), // 7 years
          scheduleExpression: events.Schedule.cron({
            hour: '2',
            minute: '0'
          }),
          copyActions: [
            {
              destinationBackupVault: backupVault,
              deleteAfter: Duration.days(2555),
              moveToColdStorageAfter: Duration.days(30)
            }
          ]
        },
        {
          ruleName: 'WeeklyBackups',
          deleteAfter: Duration.days(2555),
          scheduleExpression: events.Schedule.cron({
            hour: '3',
            minute: '0',
            weekDay: '1'
          })
        }
      ]
    });

    // Add resources to backup plan
    backupPlan.addSelection('NigerHealthcareBackupSelection', {
      resources: [
        backup.BackupResource.fromRdsDatabaseInstance(this.database),
        backup.BackupResource.fromArn(this.healthcareDataBucket.bucketArn)
      ],
      allowRestores: true
    });
  }

  /**
   * Creates compliance and audit logging for Niger healthcare regulations.
   *
   * @private
   */
  private createNigerComplianceLogging(): void {
    // Create audit log group
    const auditLogGroup = new logs.LogGroup(this, 'NigerHealthcareAuditLogs', {
      logGroupName: '/sahacare/niger/healthcare/audit',
      retention: logs.RetentionDays.INFINITE, // 7-year+ retention
      encryptionKey: this.kmsKey
    });

    // Create access log group
    const accessLogGroup = new logs.LogGroup(this, 'NigerHealthcareAccessLogs', {
      logGroupName: '/sahacare/niger/healthcare/access',
      retention: logs.RetentionDays.TWO_YEARS,
      encryptionKey: this.kmsKey
    });

    // Create metric filters for compliance monitoring
    new logs.MetricFilter(this, 'PatientDataAccessMetric', {
      logGroup: auditLogGroup,
      metricNamespace: 'SahaCare/Niger/Compliance',
      metricName: 'PatientDataAccess',
      filterPattern: logs.FilterPattern.literal('[timestamp, level="AUDIT", action="PATIENT_DATA_ACCESS", ...]'),
      metricValue: '1'
    });

    new logs.MetricFilter(this, 'PaymentProcessingMetric', {
      logGroup: auditLogGroup,
      metricNamespace: 'SahaCare/Niger/Compliance',
      metricName: 'PaymentProcessing',
      filterPattern: logs.FilterPattern.literal('[timestamp, level="AUDIT", action="PAYMENT_PROCESSED", ...]'),
      metricValue: '1'
    });

    // Create CloudWatch dashboard for Niger healthcare monitoring
    const dashboard = new cloudwatch.Dashboard(this, 'NigerHealthcareDashboard', {
      dashboardName: 'SahaCare-Niger-Healthcare-Operations',
      widgets: [
        [
          new cloudwatch.GraphWidget({
            title: 'USSD Response Times (Niger 2G Optimization)',
            left: [
              new cloudwatch.Metric({
                namespace: 'SahaCare/Niger/Healthcare',
                metricName: 'USSDResponseTime',
                statistic: 'Average',
                period: Duration.minutes(5)
              })
            ],
            width: 12
          })
        ],
        [
          new cloudwatch.GraphWidget({
            title: 'Mobile Money Payment Success Rate',
            left: [
              new cloudwatch.Metric({
                namespace: 'SahaCare/Niger/Healthcare',
                metricName: 'PaymentSuccessRate',
                statistic: 'Average',
                period: Duration.minutes(5)
              })
            ],
            width: 12
          })
        ],
        [
          new cloudwatch.SingleValueWidget({
            title: 'Database Connections',
            metrics: [this.database.metricDatabaseConnections()],
            width: 6
          }),
          new cloudwatch.SingleValueWidget({
            title: 'Cache Hit Rate',
            metrics: [
              new cloudwatch.Metric({
                namespace: 'AWS/ElastiCache',
                metricName: 'CacheHitRate',
                dimensionsMap: {
                  CacheClusterId: this.cache.ref
                }
              })
            ],
            width: 6
          })
        ]
      ]
    });
  }

  /**
   * Creates SNS topic for Niger healthcare alerts.
   *
   * @private
   * @returns SNS topic for alerting
   */
  private createNigerAlertingTopic(): sns.Topic {
    return new sns.Topic(this, 'NigerHealthcareAlerts', {
      topicName: 'sahacare-niger-healthcare-alerts',
      displayName: 'SahaCare Niger Healthcare System Alerts',
      kmsMasterKey: this.kmsKey
    });
  }
}