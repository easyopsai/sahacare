# Niger Healthcare Backup and Disaster Recovery Procedures

**Document Version:** 1.0
**Created:** 2025-09-21
**Purpose:** Comprehensive backup and disaster recovery procedures for SahaCare Niger healthcare platform
**Compliance:** Niger healthcare data retention (7-year minimum), West Africa disaster recovery standards

## Executive Summary

This document outlines comprehensive backup, disaster recovery, and business continuity procedures for the SahaCare Niger healthcare platform. All procedures comply with Niger healthcare regulations requiring 7-year data retention and ensure minimal service disruption for critical healthcare appointment booking services.

## Healthcare Data Classification

### Critical Healthcare Data (Tier 1)
- **Patient Medical Records**: Appointment history, medical conditions, prescriptions
- **Payment Transaction Records**: Mobile money payments, insurance claims, billing
- **Audit Logs**: All system access, data modifications, compliance tracking
- **Retention**: 7 years minimum (Niger healthcare law requirement)
- **RTO**: 2 hours maximum
- **RPO**: 15 minutes maximum

### Operational Data (Tier 2)
- **Clinic Schedules**: Provider availability, appointment slots, facility information
- **System Configuration**: Application settings, user preferences, localization
- **Communication Logs**: SMS delivery status, USSD session transcripts
- **Retention**: 3 years
- **RTO**: 4 hours maximum
- **RPO**: 1 hour maximum

### Temporary Data (Tier 3)
- **Session Data**: USSD sessions, temporary authentication tokens
- **Cache Data**: Appointment slot availability, frequently accessed information
- **Log Files**: Application logs, performance metrics (non-audit)
- **Retention**: 90 days
- **RTO**: 8 hours maximum
- **RPO**: 4 hours maximum

## Backup Infrastructure

### Primary Backup System (AWS)

#### AWS Backup Service Configuration
```yaml
Backup Schedule:
  - Daily: 2:00 AM WAT (West Africa Time)
  - Weekly: Sunday 3:00 AM WAT
  - Monthly: 1st of month 4:00 AM WAT
  - Yearly: January 1st 5:00 AM WAT

Retention Policy:
  - Daily: 35 days
  - Weekly: 12 weeks
  - Monthly: 12 months
  - Yearly: 7 years (healthcare compliance)

Encryption:
  - KMS Key: Niger Healthcare Encryption Key
  - Algorithm: AES-256
  - Key Rotation: Annual
```

#### Cross-Region Replication
- **Primary Region**: Africa (Cape Town) - af-south-1
- **Secondary Region**: Europe (Ireland) - eu-west-1
- **Replication Schedule**: Real-time for Tier 1, 4-hour for Tier 2
- **Network**: AWS Global Infrastructure with encryption in transit

### Local Niger Infrastructure Backup

#### Partner Data Center (Niamey)
- **Location**: Centre de Données Niger (CDN) - Niamey
- **Connectivity**: Dedicated VPN tunnel to AWS
- **Synchronization**: Daily encrypted transfer at 1:00 AM WAT
- **Storage**: Local encrypted storage with 7-year retention
- **Purpose**: Regulatory compliance and local access during international connectivity issues

#### Mobile Network Operator Backup
- **Orange Niger**: USSD session data backup every 6 hours
- **Airtel Niger**: Payment transaction replication every 2 hours
- **Moov Niger**: SMS delivery status backup daily
- **Access**: Read-only access for regulatory compliance verification

## Database Backup Procedures

### PostgreSQL Healthcare Database

#### Automated Backup Process
```bash
#!/bin/bash
# Niger Healthcare Database Backup Script
# Runs daily at 2:00 AM WAT via AWS Lambda

export PGPASSWORD="${DATABASE_PASSWORD}"
export BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
export S3_BUCKET="sahacare-niger-healthcare-backup"
export KMS_KEY_ID="arn:aws:kms:af-south-1:ACCOUNT:key/KEY-ID"

# Create encrypted database dump
pg_dump -h ${DATABASE_HOST} \
        -U ${DATABASE_USER} \
        -d sahacare_niger_healthcare \
        --clean --create --if-exists \
        --verbose \
        --format=custom \
        --compress=9 > /tmp/sahacare_db_${BACKUP_DATE}.dump

# Encrypt backup file
aws kms encrypt \
    --key-id ${KMS_KEY_ID} \
    --plaintext fileb:///tmp/sahacare_db_${BACKUP_DATE}.dump \
    --output text \
    --query CiphertextBlob | base64 -d > /tmp/sahacare_db_${BACKUP_DATE}.encrypted

# Upload to S3 with server-side encryption
aws s3 cp /tmp/sahacare_db_${BACKUP_DATE}.encrypted \
    s3://${S3_BUCKET}/database/daily/${BACKUP_DATE}/ \
    --server-side-encryption aws:kms \
    --ssekms-key-id ${KMS_KEY_ID} \
    --metadata backup-type=daily,data-classification=tier1-healthcare

# Verify backup integrity
aws s3api head-object \
    --bucket ${S3_BUCKET} \
    --key database/daily/${BACKUP_DATE}/sahacare_db_${BACKUP_DATE}.encrypted \
    --sse-customer-key ${KMS_KEY_ID}

# Clean up temporary files
rm -f /tmp/sahacare_db_${BACKUP_DATE}.*

# Log backup completion for audit trail
echo "[$(date)] Niger healthcare database backup completed: ${BACKUP_DATE}" >> /var/log/sahacare/backup-audit.log
```

#### Point-in-Time Recovery (PITR)
- **WAL Archiving**: Continuous archival to encrypted S3 bucket
- **Recovery Window**: 35 days for point-in-time recovery
- **Recovery Procedure**: Automated restoration from any point within window
- **Testing**: Monthly recovery tests to verify backup integrity

### Redis Cache Backup

#### Slot Snapshot Persistence
```bash
#!/bin/bash
# Redis Appointment Slot Backup
# Critical for appointment booking continuity

export REDIS_HOST="${REDIS_CLUSTER_ENDPOINT}"
export BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
export S3_BUCKET="sahacare-niger-healthcare-backup"

# Create Redis snapshot
redis-cli -h ${REDIS_HOST} --rdb /tmp/redis_snapshot_${BACKUP_DATE}.rdb

# Compress and encrypt snapshot
gzip /tmp/redis_snapshot_${BACKUP_DATE}.rdb
aws kms encrypt \
    --key-id ${KMS_KEY_ID} \
    --plaintext fileb:///tmp/redis_snapshot_${BACKUP_DATE}.rdb.gz \
    --output text \
    --query CiphertextBlob | base64 -d > /tmp/redis_snapshot_${BACKUP_DATE}.encrypted

# Upload to S3
aws s3 cp /tmp/redis_snapshot_${BACKUP_DATE}.encrypted \
    s3://${S3_BUCKET}/cache/hourly/${BACKUP_DATE}/ \
    --metadata backup-type=hourly,data-classification=tier2-operational

# Retention: 7 days for cache snapshots
find /tmp -name "redis_snapshot_*.encrypted" -mtime +7 -delete
```

## File Storage Backup

### S3 Healthcare Documents

#### Versioning and Lifecycle Management
```json
{
  "Rules": [
    {
      "ID": "NigerHealthcareRetention",
      "Status": "Enabled",
      "Filter": {
        "Prefix": "healthcare-documents/"
      },
      "Transitions": [
        {
          "Days": 30,
          "StorageClass": "STANDARD_IA"
        },
        {
          "Days": 90,
          "StorageClass": "GLACIER"
        },
        {
          "Days": 365,
          "StorageClass": "DEEP_ARCHIVE"
        }
      ],
      "Expiration": {
        "Days": 2555
      },
      "NoncurrentVersionExpiration": {
        "NoncurrentDays": 90
      }
    }
  ]
}
```

#### Cross-Region Replication Configuration
```json
{
  "Role": "arn:aws:iam::ACCOUNT:role/S3ReplicationRole",
  "Rules": [
    {
      "ID": "NigerHealthcareDisasterRecovery",
      "Status": "Enabled",
      "Priority": 1,
      "Filter": {
        "Prefix": "healthcare-documents/"
      },
      "Destination": {
        "Bucket": "arn:aws:s3:::sahacare-niger-dr-backup",
        "StorageClass": "STANDARD_IA",
        "EncryptionConfiguration": {
          "ReplicaKmsKeyID": "arn:aws:kms:eu-west-1:ACCOUNT:key/KEY-ID"
        }
      }
    }
  ]
}
```

## Disaster Recovery Procedures

### Service Tier Recovery Matrix

| Service | RTO | RPO | Recovery Method | Verification |
|---------|-----|-----|-----------------|--------------|
| USSD Gateway | 2 hours | 15 minutes | Lambda auto-scaling + ELB | USSD test calls |
| Payment Processing | 1 hour | 5 minutes | Multi-region deployment | Test transactions |
| Database | 4 hours | 15 minutes | RDS automated backup restore | Data integrity checks |
| SMS Service | 30 minutes | 1 hour | Provider failover | Test SMS delivery |
| Cache Layer | 1 hour | 4 hours | Redis cluster recreation | Slot availability tests |

### Regional Disaster Recovery

#### Scenario 1: AWS Region Failure
```yaml
Recovery Steps:
  1. DNS Failover:
     - Route53 health checks detect failure
     - Automatic DNS failover to secondary region
     - TTL: 60 seconds for rapid failover

  2. Database Recovery:
     - Promote read replica in secondary region
     - Update connection strings via Secrets Manager
     - Verify data consistency

  3. Application Deployment:
     - Deploy latest application version from CodeCommit
     - Configure Lambda functions with new database endpoints
     - Update API Gateway configurations

  4. Cache Restoration:
     - Deploy new ElastiCache cluster
     - Restore from latest backup
     - Warm cache with critical appointment data

  5. Verification:
     - Test USSD functionality (*99# calls)
     - Verify payment processing with test transactions
     - Confirm SMS delivery to Niger mobile numbers
     - Check appointment booking end-to-end workflow

Estimated Total Recovery Time: 6 hours
```

#### Scenario 2: Niger Internet Connectivity Disruption
```yaml
Local Recovery Procedures:
  1. Activate Local Data Center:
     - Switch to Niamey data center backup
     - Use cached appointment data
     - Enable offline USSD menu system

  2. Mobile Operator Coordination:
     - Contact Orange Niger, Airtel Niger, Moov Niger
     - Activate backup USSD routing
     - Implement SMS delivery via local gateways

  3. Limited Service Mode:
     - Enable appointment viewing only
     - Disable new bookings temporarily
     - Provide emergency contact information

  4. Data Synchronization:
     - Queue transactions for later sync
     - Maintain audit logs locally
     - Prepare for eventual AWS reconnection

Recovery Time: 30 minutes for limited service
Full Service Restoration: 2 hours after connectivity restored
```

### Payment System Disaster Recovery

#### Mobile Money Provider Failover
```yaml
Airtel Money Failure Recovery:
  1. Automatic Detection:
     - Health check failures > 3 consecutive
     - Payment API timeout > 30 seconds
     - Error rate > 10% in 5-minute window

  2. Failover Actions:
     - Redirect Airtel customers to Moov Money
     - Display provider switch notification in Hausa/French
     - Log all failover events for audit

  3. Recovery Verification:
     - Test payment with 100 CFA transaction
     - Verify SMS confirmation delivery
     - Monitor success rates for 30 minutes

Moov Money Failure Recovery:
  - Similar process with Airtel Money as backup
  - Cross-provider customer communication
  - Regulatory notification to Niger central bank
```

## Testing and Validation Procedures

### Monthly Backup Testing
```bash
#!/bin/bash
# Monthly Backup Validation Test
# Executed 3rd Sunday of each month at 6:00 AM WAT

# Test database backup restoration
create_test_environment() {
    aws rds create-db-instance \
        --db-instance-identifier sahacare-test-restore \
        --db-instance-class db.t3.micro \
        --engine postgres \
        --allocated-storage 20
}

# Restore from latest backup
restore_latest_backup() {
    LATEST_BACKUP=$(aws backup describe-recovery-points \
        --backup-vault-name niger-healthcare-backup-vault \
        --query 'RecoveryPoints[0].RecoveryPointArn' \
        --output text)

    aws backup start-restore-job \
        --recovery-point-arn $LATEST_BACKUP \
        --resource-type RDS \
        --metadata InstanceIdentifier=sahacare-test-restore
}

# Validate data integrity
validate_restored_data() {
    # Connect to restored database
    export PGPASSWORD="${TEST_DB_PASSWORD}"

    # Run data integrity checks
    psql -h ${TEST_DB_HOST} -U ${TEST_DB_USER} -d sahacare_niger_healthcare << EOF
        -- Check patient record count
        SELECT COUNT(*) as patient_count FROM patients;

        -- Check appointment data integrity
        SELECT COUNT(*) as appointment_count FROM appointments
        WHERE created_at >= CURRENT_DATE - INTERVAL '30 days';

        -- Verify payment transaction consistency
        SELECT COUNT(*) as payment_count FROM payment_transactions
        WHERE status = 'completed'
        AND created_at >= CURRENT_DATE - INTERVAL '7 days';

        -- Check audit log completeness
        SELECT COUNT(*) as audit_count FROM audit_logs
        WHERE event_type = 'PATIENT_DATA_ACCESS'
        AND created_at >= CURRENT_DATE - INTERVAL '24 hours';
EOF
}

# Cleanup test environment
cleanup_test_environment() {
    aws rds delete-db-instance \
        --db-instance-identifier sahacare-test-restore \
        --skip-final-snapshot
}

# Execute monthly test
echo "[$(date)] Starting monthly backup validation test"
create_test_environment
sleep 300  # Wait for instance creation
restore_latest_backup
sleep 1800  # Wait for restoration
validate_restored_data
cleanup_test_environment
echo "[$(date)] Monthly backup validation test completed"
```

### Quarterly Disaster Recovery Testing
- **Full Regional Failover**: Complete service migration to secondary region
- **Network Isolation Testing**: Simulate Niger internet connectivity loss
- **Payment Provider Failover**: Test mobile money provider redundancy
- **Security Validation**: Verify encryption and access controls post-recovery
- **Performance Testing**: Ensure recovered systems meet 2G performance requirements

## Compliance and Regulatory Requirements

### Niger Healthcare Data Retention Laws
- **Minimum Retention**: 7 years for all patient-related data
- **Maximum Retention**: No legal maximum, but cost optimization after 10 years
- **Data Location**: Primary storage must be accessible from Niger jurisdiction
- **Audit Requirements**: Complete access logs with 7-year retention
- **Encryption**: AES-256 minimum for data at rest and in transit

### West Africa Disaster Recovery Standards
- **Regional Redundancy**: Multi-country backup storage required
- **Recovery Time**: Critical healthcare systems < 4 hours
- **Data Sovereignty**: Compliance with ECOWAS data protection frameworks
- **Cross-Border Transfer**: Encrypted transfers with audit trails

### Mobile Money Compliance
- **Transaction Records**: 7-year retention for all payment data
- **Reconciliation**: Daily reconciliation with mobile money providers
- **Fraud Detection**: Real-time monitoring and 48-hour investigation
- **Central Bank Reporting**: Weekly transaction summaries to Niger central bank

## Emergency Contact Information

### Technical Response Team
- **Primary On-Call**: +227 XX XX XX XX (24/7 Niger mobile)
- **Backup On-Call**: +33 X XX XX XX XX (France-based technical lead)
- **Database Admin**: +227 XX XX XX XX (Niger local DBA)
- **Security Officer**: +1 XXX XXX XXXX (US-based security team)

### Vendor Emergency Contacts
- **AWS Support**: Enterprise Support Case (Priority: Critical)
- **Orange Niger**: +227 20 XX XX XX (Technical Operations)
- **Airtel Niger**: +227 21 XX XX XX (Business Continuity)
- **Moov Niger**: +227 22 XX XX XX (System Operations)

### Regulatory Contacts
- **Niger Ministry of Health**: +227 20 XX XX XX (Healthcare Systems Division)
- **Niger Central Bank**: +227 20 XX XX XX (Digital Payments Oversight)
- **Niger Telecom Authority**: +227 20 XX XX XX (Emergency Communications)

## Performance Metrics and SLAs

### Backup Performance Targets
- **Database Backup Time**: < 30 minutes for daily backup
- **File Backup Time**: < 2 hours for complete document backup
- **Cross-Region Sync**: < 4 hours for Tier 1 data
- **Backup Verification**: < 15 minutes for integrity checks

### Recovery Performance Targets
- **Database Recovery**: < 4 hours from backup initiation
- **Application Recovery**: < 2 hours from deployment start
- **Cache Recovery**: < 1 hour for appointment slot data
- **Full Service Recovery**: < 6 hours for complete system restoration

### Monitoring and Alerting
- **Backup Failure**: Immediate alert to on-call team
- **Recovery Time Violation**: Alert if RTO exceeded by 25%
- **Data Integrity Issues**: Immediate escalation to security team
- **Compliance Violations**: Automatic notification to legal team

## Version Control and Documentation

### Document Updates
- **Review Frequency**: Quarterly review of all procedures
- **Update Triggers**: Infrastructure changes, regulatory updates, incident learnings
- **Approval Process**: Technical lead + compliance officer sign-off
- **Distribution**: All team members + regulatory filing

### Procedure Testing
- **Test Frequency**: Monthly for critical procedures, quarterly for full DR
- **Documentation**: Test results logged in compliance management system
- **Continuous Improvement**: Procedure updates based on test outcomes
- **Training**: Quarterly team training on updated procedures

---

**Document Control:**
- **Next Review Date:** 2025-12-21
- **Owner:** Niger Healthcare Operations Team
- **Approved By:** Healthcare Compliance Officer
- **Distribution:** Technical Team, Management, Regulatory Affairs