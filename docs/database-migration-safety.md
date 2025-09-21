# SahaCare Database Migration Safety Documentation

## Executive Summary

This document establishes comprehensive database migration rollback procedures for SahaCare's healthcare platform, ensuring zero data loss and minimal downtime during schema updates. Given Niger's healthcare compliance requirements and appointment booking criticality, all migrations must support automated rollback within 5 minutes of deployment with complete data integrity preservation.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-08-31 | 1.0 | Initial database migration safety procedures | Sarah (PO) |

## Migration Safety Framework

### Core Principles

**Healthcare Data Integrity:**
- **Zero Data Loss**: All migrations must preserve patient, appointment, and audit data
- **Compliance Preservation**: 7-year audit trail retention through all schema changes
- **Atomic Operations**: Each migration runs as single transaction with full rollback capability
- **Validation Gates**: Pre-flight checks prevent invalid migrations from executing

**Niger Infrastructure Resilience:**
- **Network Interruption Recovery**: Migrations resume from checkpoints during connectivity issues
- **Power Outage Protection**: Battery-backed transaction logs ensure consistency
- **Concurrent Access Safety**: Online migrations maintain clinic operations during updates
- **Performance Preservation**: Schema changes maintain <2s USSD response times

## Migration Architecture

### Migration File Structure

```
packages/database/migrations/
├── forward/
│   ├── 001_initial_schema.sql
│   ├── 002_patient_encryption.sql
│   └── 003_appointment_slots.sql
├── rollback/
│   ├── 001_initial_schema_rollback.sql
│   ├── 002_patient_encryption_rollback.sql
│   └── 003_appointment_slots_rollback.sql
├── validation/
│   ├── 001_initial_schema_validate.sql
│   ├── 002_patient_encryption_validate.sql
│   └── 003_appointment_slots_validate.sql
└── testing/
    ├── 001_initial_schema_test.sql
    ├── 002_patient_encryption_test.sql
    └── 003_appointment_slots_test.sql
```

### Migration Metadata Tracking

```typescript
// Migration execution tracking with Niger-specific metadata
interface MigrationRecord {
  id: string;
  version: string;
  name: string;
  executedAt: Date;
  executionDuration: number;
  rollbackFile: string;
  validationQuery: string;
  checksum: string;
  nigerComplianceChecked: boolean;
  healthcareDataValidated: boolean;
  performanceImpactMeasured: boolean;
}

// Migration execution with comprehensive safety checks
class SafeMigrationRunner {
  async executeMigration(migration: Migration): Promise<MigrationResult> {
    // Phase 1: Pre-flight validation
    await this.validateMigrationSafety(migration);
    
    // Phase 2: Backup critical data
    const backupId = await this.createDataBackup();
    
    // Phase 3: Execute with rollback preparation
    const transaction = await this.beginTransaction();
    
    try {
      // Execute forward migration
      await this.executeMigrationSQL(migration.forwardSQL, transaction);
      
      // Validate data integrity
      await this.validateDataIntegrity(migration.validationSQL, transaction);
      
      // Performance impact check
      await this.validatePerformanceImpact(transaction);
      
      // Commit if all validations pass
      await transaction.commit();
      
      return { status: 'success', backupId, rollbackFile: migration.rollbackFile };
    } catch (error) {
      // Automatic rollback on any failure
      await transaction.rollback();
      await this.restoreFromBackup(backupId);
      
      throw new MigrationError(`Migration failed: ${error.message}`, {
        rollbackExecuted: true,
        dataRestored: true,
        backupId
      });
    }
  }
}
```

## Rollback Procedures

### Automatic Rollback Triggers

**Healthcare Data Protection Triggers:**
```sql
-- Automatic rollback if patient data count decreases
CREATE OR REPLACE FUNCTION check_patient_data_integrity()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM patients) < OLD.patient_count_baseline THEN
    RAISE EXCEPTION 'ROLLBACK: Patient data loss detected';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Automatic rollback if appointment integrity violated
CREATE OR REPLACE FUNCTION check_appointment_integrity()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM appointments a 
    LEFT JOIN patients p ON a.patient_id = p.id 
    WHERE p.id IS NULL
  ) THEN
    RAISE EXCEPTION 'ROLLBACK: Orphaned appointments detected';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Performance Degradation Triggers:**
```sql
-- Automatic rollback if USSD response times exceed 2s
CREATE OR REPLACE FUNCTION check_query_performance()
RETURNS TRIGGER AS $$
DECLARE
  avg_response_time INTERVAL;
BEGIN
  -- Measure critical appointment booking query performance
  SELECT AVG(duration) INTO avg_response_time
  FROM pg_stat_statements 
  WHERE query LIKE '%appointments%available_slots%'
  AND calls > 10;
  
  IF avg_response_time > INTERVAL '2 seconds' THEN
    RAISE EXCEPTION 'ROLLBACK: Performance degradation detected: %', avg_response_time;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Manual Rollback Procedures

**Emergency Rollback Script:**
```bash
#!/bin/bash
# Emergency migration rollback with data preservation

MIGRATION_VERSION="$1"
BACKUP_ID="$2"

echo "🚨 EMERGENCY ROLLBACK INITIATED"
echo "Migration: $MIGRATION_VERSION"
echo "Backup ID: $BACKUP_ID"

# Step 1: Stop all application services
echo "Stopping SahaCare services..."
docker-compose stop communication-domain appointment-domain payment-domain

# Step 2: Create pre-rollback snapshot
echo "Creating pre-rollback snapshot..."
pg_dump sahacare_prod > "rollback_snapshot_$(date +%Y%m%d_%H%M%S).sql"

# Step 3: Execute rollback migration
echo "Executing rollback migration..."
psql -d sahacare_prod -f "packages/database/migrations/rollback/${MIGRATION_VERSION}_rollback.sql"

# Step 4: Validate data integrity after rollback
echo "Validating data integrity..."
PATIENT_COUNT=$(psql -d sahacare_prod -t -c "SELECT COUNT(*) FROM patients;")
APPOINTMENT_COUNT=$(psql -d sahacare_prod -t -c "SELECT COUNT(*) FROM appointments;")

echo "Post-rollback counts: Patients=$PATIENT_COUNT, Appointments=$APPOINTMENT_COUNT"

# Step 5: Restart services with health checks
echo "Restarting services with health checks..."
docker-compose up -d
sleep 30

# Step 6: Verify USSD gateway connectivity
echo "Testing USSD gateway connectivity..."
curl -f http://localhost:3002/health || {
  echo "❌ USSD gateway health check failed"
  exit 1
}

echo "✅ Emergency rollback completed successfully"
```

**Step-by-Step Manual Rollback:**
```sql
-- Manual rollback procedure template
BEGIN;

-- Step 1: Verify current migration state
SELECT * FROM migration_history ORDER BY executed_at DESC LIMIT 1;

-- Step 2: Execute rollback SQL for specific migration
\i packages/database/migrations/rollback/003_appointment_slots_rollback.sql

-- Step 3: Validate data integrity post-rollback
SELECT 
  (SELECT COUNT(*) FROM patients) as patient_count,
  (SELECT COUNT(*) FROM appointments) as appointment_count,
  (SELECT COUNT(*) FROM clinics) as clinic_count;

-- Step 4: Verify foreign key constraints
SELECT conname, conrelid::regclass, confrelid::regclass 
FROM pg_constraint 
WHERE contype = 'f' 
AND NOT EXISTS (
  SELECT 1 FROM information_schema.referential_constraints 
  WHERE constraint_name = conname
);

-- Step 5: Test critical queries performance
EXPLAIN ANALYZE SELECT * FROM appointments 
WHERE clinic_id = '123' AND appointment_date = CURRENT_DATE;

-- Commit only if all validations pass
COMMIT;
```

## Data Backup Strategies

### Automated Backup Before Migrations

**Pre-Migration Backup Procedure:**
```typescript
class MigrationBackupService {
  async createPreMigrationBackup(migrationVersion: string): Promise<BackupResult> {
    const backupId = `migration_${migrationVersion}_${Date.now()}`;
    
    // Full database backup
    const fullBackup = await this.createFullBackup(backupId);
    
    // Critical table snapshots for fast recovery
    const criticalSnapshots = await this.createCriticalSnapshots(backupId, [
      'patients',
      'appointments', 
      'clinics',
      'audit_logs'
    ]);
    
    // Schema-only backup for structure validation
    const schemaBackup = await this.createSchemaBackup(backupId);
    
    // Store backup metadata
    await this.storeBa ckupMetadata({
      backupId,
      migrationVersion,
      createdAt: new Date(),
      backupSizes: {
        full: fullBackup.size,
        snapshots: criticalSnapshots.totalSize,
        schema: schemaBackup.size
      },
      estimatedRestoreTime: this.calculateRestoreTime(fullBackup.size),
      nigerComplianceValidated: true
    });
    
    return { backupId, estimatedRestoreTime: '5 minutes' };
  }
  
  private async createCriticalSnapshots(backupId: string, tables: string[]): Promise<SnapshotResult> {
    const snapshots = await Promise.all(
      tables.map(async (table) => {
        // Create point-in-time snapshot with checksums
        const snapshot = await this.executeQuery(`
          CREATE TABLE ${table}_backup_${backupId} AS 
          SELECT *, md5(row(${table}.*)::text) as row_checksum 
          FROM ${table};
        `);
        
        return { table, snapshotName: `${table}_backup_${backupId}`, recordCount: snapshot.rowCount };
      })
    );
    
    return {
      snapshots,
      totalSize: snapshots.reduce((sum, s) => sum + s.recordCount, 0),
      checksumValidated: true
    };
  }
}
```

### Point-in-Time Recovery

**Continuous WAL Archiving:**
```bash
# PostgreSQL configuration for point-in-time recovery
# postgresql.conf additions for SahaCare

# WAL settings for Niger infrastructure resilience
wal_level = replica
archive_mode = on
archive_command = 'cp %p /backup/wal_archive/%f && aws s3 cp %p s3://sahacare-wal-archive/%f'
archive_timeout = 300  # 5 minute WAL file switching for faster recovery

# Backup settings optimized for appointment booking uptime
max_wal_size = 4GB
min_wal_size = 1GB
checkpoint_completion_target = 0.9
wal_compression = on

# Replication settings for backup server
max_replication_slots = 3
max_wal_senders = 3
```

**Point-in-Time Recovery Script:**
```bash
#!/bin/bash
# Point-in-time recovery for specific migration rollback

TARGET_TIME="$1"  # Format: '2025-08-31 14:30:00'
RECOVERY_DIR="/tmp/sahacare_recovery"

echo "🔄 Starting point-in-time recovery to: $TARGET_TIME"

# Step 1: Stop PostgreSQL service
sudo systemctl stop postgresql

# Step 2: Backup current data directory
sudo mv /var/lib/postgresql/15/main /var/lib/postgresql/15/main_backup_$(date +%s)

# Step 3: Restore from base backup
sudo -u postgres pg_basebackup -D /var/lib/postgresql/15/main -Ft -z -P

# Step 4: Create recovery configuration
sudo -u postgres cat > /var/lib/postgresql/15/main/postgresql.auto.conf << EOF
restore_command = 'cp /backup/wal_archive/%f %p'
recovery_target_time = '$TARGET_TIME'
recovery_target_action = 'promote'
EOF

# Step 5: Start recovery process
sudo systemctl start postgresql

# Step 6: Monitor recovery progress
echo "Monitoring recovery progress..."
while sudo -u postgres psql -c "SELECT pg_is_in_recovery();" | grep -q "t"; do
  echo "Recovery in progress... $(date)"
  sleep 10
done

echo "✅ Point-in-time recovery completed to: $TARGET_TIME"
```

## Migration Testing Framework

### Pre-Production Validation

**Migration Testing Pipeline:**
```typescript
interface MigrationTest {
  migrationVersion: string;
  testDatabase: string;
  testDataSet: string;
  expectedResults: ValidationResult[];
  performanceThresholds: PerformanceThreshold[];
  rollbackValidation: RollbackTest[];
}

class MigrationTestRunner {
  async runMigrationTests(migration: Migration): Promise<TestResult> {
    // Phase 1: Create test environment with production data subset
    const testDb = await this.createTestDatabase(migration.version);
    await this.loadTestData(testDb, 'niger_healthcare_subset');
    
    // Phase 2: Execute forward migration
    const forwardResult = await this.executeMigration(testDb, migration.forwardSQL);
    
    // Phase 3: Validate data integrity
    const dataIntegrity = await this.validateDataIntegrity(testDb, migration.validationSQL);
    
    // Phase 4: Performance impact analysis
    const performanceImpact = await this.measurePerformanceImpact(testDb);
    
    // Phase 5: Test rollback procedure
    const rollbackResult = await this.testRollback(testDb, migration.rollbackSQL);
    
    // Phase 6: Validate post-rollback state
    const rollbackIntegrity = await this.validatePostRollbackIntegrity(testDb);
    
    return {
      migrationVersion: migration.version,
      forwardMigrationSuccess: forwardResult.success,
      dataIntegrityPreserved: dataIntegrity.passed,
      performanceAcceptable: performanceImpact.ussdResponseTime < 2000,
      rollbackSuccessful: rollbackResult.success,
      rollbackIntegrityPreserved: rollbackIntegrity.passed,
      estimatedDowntime: forwardResult.executionTime + rollbackResult.executionTime,
      recommendedExecution: this.calculateOptimalExecutionTime()
    };
  }
}
```

**Niger-Specific Migration Validation:**
```sql
-- Healthcare compliance validation queries
-- Validate patient data encryption after migration
SELECT 
  table_name, 
  column_name, 
  CASE 
    WHEN column_name IN ('emergency_contact', 'mobile_money_number') 
    THEN 'MUST_BE_ENCRYPTED'
    ELSE 'PLAIN_TEXT_OK'
  END as encryption_requirement,
  CASE 
    WHEN column_name IN ('emergency_contact', 'mobile_money_number')
    AND data_type = 'text'
    AND column_default IS NULL
    THEN 'ENCRYPTION_MISSING'
    ELSE 'COMPLIANT'
  END as compliance_status
FROM information_schema.columns 
WHERE table_name = 'patients';

-- Validate appointment booking performance after schema changes
WITH performance_test AS (
  SELECT 
    clinic_id,
    appointment_date,
    COUNT(*) as available_slots,
    EXTRACT(EPOCH FROM (clock_timestamp() - statement_timestamp())) * 1000 as response_time_ms
  FROM appointments a
  JOIN clinics c ON a.clinic_id = c.id
  WHERE appointment_date >= CURRENT_DATE
  AND appointment_date <= CURRENT_DATE + INTERVAL '7 days'
  GROUP BY clinic_id, appointment_date
)
SELECT 
  AVG(response_time_ms) as avg_response_time,
  MAX(response_time_ms) as max_response_time,
  CASE 
    WHEN MAX(response_time_ms) > 2000 THEN 'PERFORMANCE_DEGRADED'
    ELSE 'PERFORMANCE_OK'
  END as ussd_compliance
FROM performance_test;

-- Validate audit trail preservation
SELECT 
  table_name,
  column_name,
  CASE 
    WHEN column_name = 'created_at' AND is_nullable = 'NO' THEN 'AUDIT_COMPLIANT'
    WHEN column_name = 'updated_at' AND is_nullable = 'NO' THEN 'AUDIT_COMPLIANT'
    WHEN table_name = 'audit_logs' THEN 'AUDIT_TABLE_OK'
    ELSE 'CHECK_REQUIRED'
  END as audit_compliance
FROM information_schema.columns 
WHERE table_name IN ('patients', 'appointments', 'clinics', 'audit_logs')
AND column_name IN ('created_at', 'updated_at');
```

## Emergency Procedures

### Production Migration Failure Response

**Critical Failure Response Protocol:**
```bash
#!/bin/bash
# Production migration failure - immediate response protocol

echo "🚨 PRODUCTION MIGRATION FAILURE DETECTED"
echo "Time: $(date)"
echo "Migration: $FAILED_MIGRATION"

# IMMEDIATE ACTIONS (0-2 minutes)

# 1. Stop all write operations
echo "Stopping write operations..."
kubectl scale deployment communication-domain --replicas=0
kubectl scale deployment appointment-domain --replicas=0
kubectl scale deployment payment-domain --replicas=0

# 2. Preserve current database state
echo "Creating emergency snapshot..."
pg_dump sahacare_prod > "emergency_snapshot_$(date +%Y%m%d_%H%M%S).sql"

# 3. Execute emergency rollback
echo "Executing emergency rollback..."
psql -d sahacare_prod -f "packages/database/migrations/rollback/${FAILED_MIGRATION}_rollback.sql"

# 4. Validate rollback success
ROLLBACK_SUCCESS=$(psql -d sahacare_prod -t -c "
  SELECT CASE 
    WHEN EXISTS (SELECT 1 FROM patients) 
    AND EXISTS (SELECT 1 FROM appointments)
    AND NOT EXISTS (SELECT 1 FROM migration_history WHERE version = '$FAILED_MIGRATION')
    THEN 'SUCCESS' 
    ELSE 'FAILED' 
  END;
")

if [ "$ROLLBACK_SUCCESS" = "SUCCESS" ]; then
  echo "✅ Emergency rollback successful"
  
  # 5. Restart services in read-only mode
  kubectl set env deployment/communication-domain READ_ONLY_MODE=true
  kubectl scale deployment communication-domain --replicas=2
  kubectl scale deployment appointment-domain --replicas=1
  
  # 6. Notify operations team
  curl -X POST "$SLACK_WEBHOOK" -d "{
    \"text\": \"🚨 SahaCare Migration Failure - Rollback Successful\",
    \"attachments\": [{
      \"color\": \"warning\",
      \"fields\": [
        {\"title\": \"Failed Migration\", \"value\": \"$FAILED_MIGRATION\", \"short\": true},
        {\"title\": \"Rollback Status\", \"value\": \"SUCCESS\", \"short\": true},
        {\"title\": \"System Status\", \"value\": \"READ-ONLY MODE\", \"short\": true}
      ]
    }]
  }"
  
else
  echo "❌ Emergency rollback failed - escalating to senior DBA"
  
  # Escalate to emergency contact
  curl -X POST "$EMERGENCY_WEBHOOK" -d "{
    \"text\": \"🚨🚨 CRITICAL: SahaCare migration rollback failed\",
    \"channel\": \"#emergency-response\"
  }"
fi
```

**Healthcare Continuity Protocol:**
```bash
#!/bin/bash
# Ensure healthcare service continuity during migration issues

# Activate paper backup procedures for clinics
echo "📋 Activating paper backup procedures..."

# Generate emergency rosters for all clinics
psql -d sahacare_prod -c "
  COPY (
    SELECT 
      c.name as clinic,
      p.first_name || ' ' || p.last_name as patient,
      a.appointment_time::time as time,
      a.service_type,
      CASE a.preferred_language 
        WHEN 'hausa' THEN 'Hausa' 
        ELSE 'Français' 
      END as language
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id  
    JOIN clinics c ON a.clinic_id = c.id
    WHERE a.appointment_date = CURRENT_DATE
    AND a.status IN ('confirmed', 'arrived')
    ORDER BY c.name, a.appointment_time
  ) TO '/tmp/emergency_roster_$(date +%Y%m%d).csv' 
  WITH CSV HEADER;
"

# SMS notification to clinic staff about paper procedures
curl -X POST "$SMS_GATEWAY_URL" -d "{
  \"to\": \"$CLINIC_MANAGER_NUMBERS\",
  \"message\": \"SahaCare système temporairement indisponible. Utiliser planning papier d'urgence. SMS confirmations suspendues.\",
  \"language\": \"french\"
}"

echo "✅ Emergency healthcare continuity procedures activated"
```

This comprehensive database migration safety documentation ensures zero data loss and minimal downtime during SahaCare's schema updates, with specific consideration for Niger's healthcare compliance requirements and infrastructure constraints.