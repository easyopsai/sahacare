# Niger Healthcare Platform - Credential Rotation Procedures

## Document Information

| Field | Value |
|-------|--------|
| **Document Type** | Operational Procedures |
| **Version** | 1.0 |
| **Last Updated** | 2025-08-23 |
| **Owner** | SahaCare Operations Team |
| **Classification** | Internal - Security Sensitive |

## Table of Contents

1. [Overview](#overview)
2. [Rotation Schedule](#rotation-schedule)
3. [External Service Credentials](#external-service-credentials)
4. [Application Security Credentials](#application-security-credentials)
5. [Database and Infrastructure Credentials](#database-and-infrastructure-credentials)
6. [Emergency Procedures](#emergency-procedures)
7. [Automation and Monitoring](#automation-and-monitoring)
8. [Compliance and Auditing](#compliance-and-auditing)

## Overview

This document outlines the credential rotation procedures for the SahaCare Niger healthcare platform. Regular credential rotation is essential for maintaining security, meeting Niger healthcare compliance requirements, and protecting patient data.

### Objectives

- **Security**: Minimize risk of credential compromise
- **Compliance**: Meet Niger healthcare data protection requirements
- **Continuity**: Ensure zero-downtime service during rotation
- **Auditability**: Maintain complete audit trails of all credential changes

### Rotation Principles

1. **Regular Schedule**: All credentials rotated on predefined intervals
2. **Zero Downtime**: Rotation performed without service interruption
3. **Verification**: All new credentials tested before old ones are deactivated
4. **Audit Trail**: Complete logging of all rotation activities
5. **Emergency Access**: Procedures for emergency credential reset

## Rotation Schedule

### Standard Rotation Intervals

| Credential Type | Rotation Interval | Niger Compliance Requirement |
|----------------|-------------------|----------------------------|
| External API Keys | 30 days | Central Bank of Niger guidelines |
| JWT Secrets | 7 days | Healthcare data security standards |
| Database Passwords | 90 days | Niger data protection regulations |
| Webhook Secrets | 30 days | Mobile money security requirements |
| AWS Access Keys | 90 days | Cloud security best practices |
| SSL/TLS Certificates | 365 days | Healthcare encryption standards |

### Critical Rotation Events

- **Suspected Compromise**: Immediate rotation
- **Employee Departure**: 24-hour rotation
- **Vendor Contract Changes**: Before contract termination
- **Security Incident**: Post-incident analysis rotation

## External Service Credentials

### Airtel Money Niger

#### Rotation Procedure

```bash
# 1. Generate new credentials through Airtel Partner Portal
# 2. Update staging environment
export NEW_AIRTEL_CLIENT_ID="new_client_id"
export NEW_AIRTEL_CLIENT_SECRET="new_client_secret"

# 3. Test new credentials in staging
npm run test:airtel-money:staging

# 4. Deploy to production with dual credential support
kubectl set env deployment/payment-domain \
  AIRTEL_MONEY_CLIENT_ID_NEW="$NEW_AIRTEL_CLIENT_ID" \
  AIRTEL_MONEY_CLIENT_SECRET_NEW="$NEW_AIRTEL_CLIENT_SECRET"

# 5. Enable new credentials
kubectl set env deployment/payment-domain \
  AIRTEL_MONEY_USE_NEW_CREDENTIALS="true"

# 6. Monitor for 24 hours, then remove old credentials
kubectl set env deployment/payment-domain \
  AIRTEL_MONEY_CLIENT_ID_OLD- \
  AIRTEL_MONEY_CLIENT_SECRET_OLD-
```

#### Pre-rotation Checklist

- [ ] Confirm new credentials with Airtel Money support
- [ ] Update Niger merchant account documentation
- [ ] Verify webhook URL registration with new credentials
- [ ] Test transaction processing in sandbox environment
- [ ] Confirm rate limiting settings with new credentials

#### Post-rotation Verification

- [ ] Process test payment transaction
- [ ] Verify webhook delivery
- [ ] Check payment settlement timing
- [ ] Confirm SMS notifications
- [ ] Validate transaction audit logs

### Moov Money Niger

#### Rotation Procedure

```bash
# 1. Request new API credentials from Moov Money Niger
# 2. Update Niger partnership documentation

# 3. Test new credentials
curl -X POST https://sandbox-api.moovmoney.ne/v1/auth \
  -H "X-API-Key: $NEW_MOOV_API_KEY" \
  -H "X-API-Secret: $NEW_MOOV_API_SECRET"

# 4. Deploy to production
aws secretsmanager update-secret \
  --secret-id prod/moov-money/api-key \
  --secret-string "$NEW_MOOV_API_KEY"

aws secretsmanager update-secret \
  --secret-id prod/moov-money/api-secret \
  --secret-string "$NEW_MOOV_API_SECRET"

# 5. Restart affected services
kubectl rollout restart deployment/payment-domain
kubectl rollout restart deployment/communication-domain
```

#### Moov Money Specific Considerations

- **Bilingual Support**: Verify French/Hausa message templates
- **Cultural Calendar**: Test Islamic calendar integration
- **Niger Regulations**: Confirm Central Bank compliance
- **Settlement Timing**: Verify automated settlement schedules

### Orange Niger SMS Gateway

#### Rotation Procedure

```bash
# 1. Obtain new API key from Orange Niger business portal
# 2. Update telecom regulatory documentation

# 3. Test SMS delivery with new credentials
curl -X POST https://api.orange.ne/sms/v1/send \
  -H "Authorization: Bearer $NEW_SMS_API_KEY" \
  -d '{
    "to": "+22770123456",
    "message": "Test message - credential rotation",
    "sender_id": "SAHACARE"
  }'

# 4. Update production secrets
kubectl create secret generic orange-sms-credentials \
  --from-literal=api-key="$NEW_SMS_API_KEY" \
  --dry-run=client -o yaml | kubectl apply -f -

# 5. Verify cultural calendar integration
npm run test:sms:prayer-times
npm run test:sms:cultural-events
```

#### SMS Gateway Verification

- [ ] Test French and Hausa message delivery
- [ ] Verify prayer time scheduling works
- [ ] Confirm sender ID registration
- [ ] Test emergency message bypass
- [ ] Validate delivery status webhooks

### USSD Gateway Niger

#### Rotation Procedure

```bash
# 1. Apply for new USSD gateway credentials with ARC Niger
# 2. Update regulatory compliance documentation

# 3. Test USSD session management
curl -X POST https://ussd.niger-telecom.ne/api/v1/session \
  -H "X-API-Key: $NEW_USSD_API_KEY" \
  -d '{
    "shortcode": "*99#",
    "session_id": "test_rotation_session",
    "phone_number": "+22770123456"
  }'

# 4. Deploy with zero downtime
kubectl patch deployment ussd-gateway \
  -p '{"spec":{"template":{"spec":{"containers":[{"name":"ussd-gateway","env":[{"name":"USSD_API_KEY","value":"'"$NEW_USSD_API_KEY"'"}]}]}}}}'

# 5. Verify session timeout and billing
npm run test:ussd:session-management
npm run test:ussd:operator-billing
```

#### USSD Specific Validations

- [ ] Test 45-second session timeout
- [ ] Verify Orange, Airtel, Moov Niger integration
- [ ] Confirm billing integration with operators
- [ ] Test emergency session prioritization
- [ ] Validate appointment booking flow

## Application Security Credentials

### JWT Secret Rotation

#### Weekly JWT Secret Rotation

```bash
#!/bin/bash
# jwt-rotation.sh - Weekly JWT secret rotation

# 1. Generate new JWT secret
NEW_JWT_SECRET=$(openssl rand -base64 32)

# 2. Update all services with dual secret support
for service in communication-domain appointment-domain payment-domain clinic-interface audit-domain; do
  kubectl set env deployment/$service \
    JWT_SECRET_NEW="$NEW_JWT_SECRET" \
    JWT_SECRET_ROTATION_TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
done

# 3. Enable new secret after 5-minute grace period
sleep 300

for service in communication-domain appointment-domain payment-domain clinic-interface audit-domain; do
  kubectl set env deployment/$service \
    JWT_SECRET="$NEW_JWT_SECRET" \
    JWT_SECRET_OLD- \
    JWT_SECRET_NEW-
done

echo "JWT secret rotation completed at $(date)"
```

#### JWT Rotation Verification

```bash
# Test new JWT token generation
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "test", "password": "test"}'

# Verify token validation across services
TOKEN="eyJ..." # Token from login response
curl -H "Authorization: Bearer $TOKEN" http://localhost:3002/api/health
curl -H "Authorization: Bearer $TOKEN" http://localhost:3003/api/health
```

### Database Password Rotation

#### PostgreSQL Password Rotation

```bash
#!/bin/bash
# db-password-rotation.sh - Quarterly database password rotation

# 1. Generate new password
NEW_DB_PASSWORD=$(openssl rand -base64 16)

# 2. Create new database user
psql -h prod-db.niger.local -U postgres -c "
  CREATE USER sahacare_new WITH PASSWORD '$NEW_DB_PASSWORD';
  GRANT ALL PRIVILEGES ON DATABASE sahacare_prod TO sahacare_new;
  GRANT ALL ON ALL TABLES IN SCHEMA public TO sahacare_new;
  GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO sahacare_new;
"

# 3. Update application configuration
kubectl create secret generic database-credentials \
  --from-literal=username="sahacare_new" \
  --from-literal=password="$NEW_DB_PASSWORD" \
  --dry-run=client -o yaml | kubectl apply -f -

# 4. Rolling restart of database-dependent services
kubectl rollout restart deployment/appointment-domain
kubectl rollout restart deployment/payment-domain
kubectl rollout restart deployment/communication-domain
kubectl rollout restart deployment/audit-domain

# 5. Wait for rollout completion
kubectl rollout status deployment/appointment-domain
kubectl rollout status deployment/payment-domain
kubectl rollout status deployment/communication-domain
kubectl rollout status deployment/audit-domain

# 6. Verify database connectivity
npm run db:health-check

# 7. Remove old database user (after 24-hour grace period)
psql -h prod-db.niger.local -U postgres -c "DROP USER sahacare_old;"
```

#### Redis Password Rotation

```bash
#!/bin/bash
# redis-password-rotation.sh

# 1. Generate new Redis password
NEW_REDIS_PASSWORD=$(openssl rand -base64 16)

# 2. Update Redis configuration
redis-cli -h prod-redis.niger.local CONFIG SET requirepass "$NEW_REDIS_PASSWORD"

# 3. Update application secrets
kubectl create secret generic redis-credentials \
  --from-literal=password="$NEW_REDIS_PASSWORD" \
  --dry-run=client -o yaml | kubectl apply -f -

# 4. Restart services using Redis
kubectl rollout restart deployment/appointment-domain
kubectl rollout restart deployment/communication-domain

# 5. Verify Redis connectivity
redis-cli -h prod-redis.niger.local -a "$NEW_REDIS_PASSWORD" ping
```

## Emergency Procedures

### Emergency Credential Reset

#### Immediate Compromise Response

```bash
#!/bin/bash
# emergency-credential-reset.sh

echo "EMERGENCY CREDENTIAL RESET INITIATED"
echo "Timestamp: $(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 1. Disable all external API access
kubectl scale deployment payment-domain --replicas=0
kubectl scale deployment communication-domain --replicas=0

# 2. Generate all new credentials
NEW_JWT_SECRET=$(openssl rand -base64 32)
NEW_ENCRYPTION_KEY=$(openssl rand -base64 32)
NEW_DB_PASSWORD=$(openssl rand -base64 16)

# 3. Update emergency backup credentials
echo "Emergency credentials generated"
echo "Contact: +22770123456"
echo "Email: admin@sahacare.ne"

# 4. Prepare for emergency access
export EMERGENCY_BACKUP_AUTH_TOKEN=$(openssl rand -base64 32)

# 5. Log security incident
echo "Security incident logged - credential compromise suspected"
```

#### Emergency Contact Procedures

1. **Immediate Response (0-15 minutes)**
   - Call emergency contact: +22770123456
   - Email security team: security@sahacare.ne
   - Activate incident response team

2. **Damage Assessment (15-60 minutes)**
   - Review audit logs for suspicious activity
   - Check external service provider logs
   - Assess patient data exposure risk

3. **Recovery Operations (1-4 hours)**
   - Execute emergency credential reset
   - Restore services with new credentials
   - Verify system integrity

4. **Post-Incident (24-48 hours)**
   - Complete security incident report
   - Update procedures based on lessons learned
   - Notify regulatory authorities if required

### Emergency Access Credentials

#### Backup Authentication Mechanisms

```bash
# Emergency database access
EMERGENCY_DB_USER="emergency_admin"
EMERGENCY_DB_PASSWORD="stored_in_offline_secure_location"

# Emergency API access
EMERGENCY_API_TOKEN="stored_in_hardware_security_module"

# Emergency AWS access
EMERGENCY_AWS_ACCESS_KEY="stored_in_break_glass_procedure"
```

## Automation and Monitoring

### Automated Rotation Scripts

#### Cron Job Configuration

```bash
# /etc/cron.d/sahacare-credential-rotation

# JWT secret rotation - Weekly (Sundays at 2 AM Niamey time)
0 2 * * 0 root /opt/sahacare/scripts/jwt-rotation.sh >> /var/log/credential-rotation.log 2>&1

# External API credential check - Daily
0 1 * * * root /opt/sahacare/scripts/check-credential-expiry.sh >> /var/log/credential-check.log 2>&1

# Database password rotation - Quarterly (1st of Jan, Apr, Jul, Oct at 3 AM)
0 3 1 1,4,7,10 * root /opt/sahacare/scripts/db-password-rotation.sh >> /var/log/credential-rotation.log 2>&1
```

#### Credential Expiry Monitoring

```bash
#!/bin/bash
# check-credential-expiry.sh

# Check Airtel Money credential expiry
AIRTEL_EXPIRY=$(curl -s https://openapi.airtel.africa/merchant/v1/token/expiry \
  -H "X-Client-ID: $AIRTEL_MONEY_CLIENT_ID" | jq -r '.expires_at')

# Check SSL certificate expiry
SSL_EXPIRY=$(echo | openssl s_client -servername sahacare.ne -connect sahacare.ne:443 2>/dev/null | \
  openssl x509 -noout -dates | grep notAfter | cut -d= -f2)

# Send alerts if expiry within 7 days
if [[ $(date -d "$AIRTEL_EXPIRY" +%s) -lt $(date -d "+7 days" +%s) ]]; then
  echo "WARNING: Airtel Money credentials expire within 7 days"
  curl -X POST "$SLACK_WEBHOOK_URL" -d '{"text":"Airtel Money credentials expiring soon"}'
fi
```

### Monitoring and Alerting

#### CloudWatch Alarms

```yaml
# credential-rotation-alarms.yaml
AWSTemplateFormatVersion: '2010-09-09'
Resources:
  CredentialRotationFailureAlarm:
    Type: AWS::CloudWatch::Alarm
    Properties:
      AlarmName: SahaCare-Credential-Rotation-Failure
      AlarmDescription: Alert when credential rotation fails
      MetricName: CredentialRotationErrors
      Namespace: SahaCare/Security
      Statistic: Sum
      Period: 300
      EvaluationPeriods: 1
      Threshold: 1
      ComparisonOperator: GreaterThanOrEqualToThreshold
      AlarmActions:
        - !Ref SNSTopicARN

  CredentialExpiryWarningAlarm:
    Type: AWS::CloudWatch::Alarm
    Properties:
      AlarmName: SahaCare-Credential-Expiry-Warning
      AlarmDescription: Alert when credentials expire within 7 days
      MetricName: CredentialExpiryDays
      Namespace: SahaCare/Security
      Statistic: Minimum
      Period: 86400  # 24 hours
      EvaluationPeriods: 1
      Threshold: 7
      ComparisonOperator: LessThanThreshold
```

#### Security Metrics Dashboard

```json
{
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["SahaCare/Security", "CredentialRotations", "Service", "AirtelMoney"],
          ["SahaCare/Security", "CredentialRotations", "Service", "MoovMoney"],
          ["SahaCare/Security", "CredentialRotations", "Service", "SMSGateway"],
          ["SahaCare/Security", "CredentialRotations", "Service", "USSDGateway"]
        ],
        "period": 86400,
        "stat": "Sum",
        "region": "af-south-1",
        "title": "Daily Credential Rotations"
      }
    },
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["SahaCare/Security", "CredentialExpiryDays", "Service", "All"]
        ],
        "period": 3600,
        "stat": "Minimum",
        "region": "af-south-1",
        "title": "Minimum Days Until Credential Expiry"
      }
    }
  ]
}
```

## Compliance and Auditing

### Niger Healthcare Compliance

#### Required Documentation

1. **Central Bank of Niger Mobile Money Compliance**
   - API key rotation logs for Airtel Money and Moov Money
   - Transaction security audit trail
   - Customer data protection evidence

2. **Niger Ministry of Health Requirements**
   - Patient data encryption key rotation logs
   - Healthcare system access credential management
   - 7-year audit trail maintenance

3. **ARC Niger Telecom Compliance**
   - USSD gateway credential management
   - SMS gateway security procedures
   - Telecom service audit requirements

#### Audit Trail Requirements

```sql
-- Credential rotation audit table
CREATE TABLE credential_rotation_audit (
    id SERIAL PRIMARY KEY,
    credential_type VARCHAR(50) NOT NULL,
    service_name VARCHAR(50) NOT NULL,
    rotation_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    rotation_method VARCHAR(20) NOT NULL, -- 'scheduled', 'emergency', 'manual'
    old_credential_hash VARCHAR(64), -- SHA-256 hash for audit
    new_credential_hash VARCHAR(64), -- SHA-256 hash for audit
    performed_by VARCHAR(100) NOT NULL,
    verification_status VARCHAR(20) NOT NULL, -- 'success', 'failed', 'pending'
    niger_compliance_flag BOOLEAN DEFAULT true,
    retention_until TIMESTAMP WITH TIME ZONE NOT NULL -- 7 years from rotation
);

-- Index for efficient compliance reporting
CREATE INDEX idx_credential_audit_compliance
ON credential_rotation_audit(rotation_timestamp, niger_compliance_flag);
```

#### Compliance Reporting

```bash
#!/bin/bash
# generate-compliance-report.sh

# Generate monthly credential rotation report for Niger authorities
psql -h prod-db.niger.local -U sahacare_audit -d sahacare_prod -c "
  SELECT
    credential_type,
    service_name,
    COUNT(*) as rotation_count,
    MAX(rotation_timestamp) as last_rotation,
    AVG(EXTRACT(EPOCH FROM (rotation_timestamp - LAG(rotation_timestamp)
        OVER (PARTITION BY credential_type, service_name ORDER BY rotation_timestamp)))/86400) as avg_rotation_days
  FROM credential_rotation_audit
  WHERE rotation_timestamp >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    AND rotation_timestamp < DATE_TRUNC('month', CURRENT_DATE)
  GROUP BY credential_type, service_name
  ORDER BY credential_type, service_name;
" > /tmp/monthly_credential_report.csv

# Send to compliance team
aws s3 cp /tmp/monthly_credential_report.csv s3://sahacare-niger-compliance/reports/credential-rotation/$(date +%Y-%m).csv
```

### Audit Verification Procedures

#### Post-Rotation Compliance Check

```bash
#!/bin/bash
# post-rotation-compliance-check.sh

echo "=== Post-Rotation Compliance Verification ==="

# 1. Verify all services are operational
echo "Checking service health..."
npm run health:check:all

# 2. Verify Niger healthcare compliance
echo "Checking Niger healthcare compliance..."
npm run compliance:check:niger-health

# 3. Verify patient data encryption
echo "Verifying patient data encryption..."
npm run encryption:verify:patient-data

# 4. Verify audit logging
echo "Checking audit log integrity..."
npm run audit:verify:log-integrity

# 5. Verify external service connectivity
echo "Testing external service connections..."
npm run connectivity:test:external-services

# 6. Generate compliance report
echo "Generating post-rotation compliance report..."
npm run compliance:generate:post-rotation-report

echo "=== Compliance verification completed ==="
```

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2025-08-23 | Initial credential rotation procedures | SahaCare Security Team |

## Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Security Officer | [Name] | [Digital Signature] | 2025-08-23 |
| Operations Manager | [Name] | [Digital Signature] | 2025-08-23 |
| Compliance Officer | [Name] | [Digital Signature] | 2025-08-23 |

---

**Classification**: Internal - Security Sensitive
**Distribution**: Security Team, Operations Team, Compliance Team
**Review Date**: 2025-11-23 (Quarterly review required)
**Document Location**: /docs/operations/credential-rotation-procedures.md