# Airtel Money API Credentials Structure and Rotation Procedures

## Overview

This document defines the structure, management, and rotation procedures for Airtel Money API credentials used in SahaCare's healthcare payment processing system for Niger operations.

## Credential Structure

### Production Credentials

```yaml
Airtel Money Merchant Account:
  client_id: "merchant-{merchant_id}-{environment}"
  client_secret: "{256-bit-secret-key}"
  merchant_id: "{airtel-assigned-merchant-id}"
  merchant_pin: "{6-digit-encrypted-pin}"
  api_url: "https://openapi.airtel.africa/merchant/v1"
  webhook_secret: "{256-bit-webhook-verification-key}"
  
Certificate Configuration:
  certificate_path: "/opt/sahacare/ssl/airtel-money-client.pem"
  private_key_path: "/opt/sahacare/ssl/airtel-money-client.key"
  ca_bundle_path: "/opt/sahacare/ssl/airtel-money-ca.pem"
```

### Sandbox Credentials

```yaml
Airtel Money Sandbox:
  client_id: "sandbox-{test_merchant_id}"
  client_secret: "{sandbox-256-bit-secret}"
  api_url: "https://openapi-sandbox.airtel.africa/merchant/v1"
  webhook_secret: "{sandbox-webhook-key}"
  test_phone_numbers:
    - "+22770000001"  # Success scenario
    - "+22770000002"  # Insufficient funds
    - "+22770000003"  # Network timeout
```

## Environment Variable Mapping

### Required Environment Variables

| Variable | Purpose | Format | Example |
|----------|---------|---------|---------|
| `AIRTEL_MONEY_CLIENT_ID` | API client identifier | String | `prod-sahacare-niger-2025` |
| `AIRTEL_MONEY_CLIENT_SECRET` | Client authentication secret | Base64 | `eyJhbGciOiJIUzI1NiIs...` |
| `AIRTEL_MONEY_MERCHANT_ID` | Merchant account identifier | Alphanumeric | `MRCNT123456` |
| `AIRTEL_MONEY_MERCHANT_PIN` | Encrypted merchant PIN | AES-256 | `encrypted:AES256:...` |
| `AIRTEL_MONEY_API_URL` | API endpoint URL | URL | `https://openapi.airtel.africa/merchant/v1` |
| `AIRTEL_MONEY_WEBHOOK_SECRET` | Webhook signature verification | Base64 | `d2ViaG9va19zZWNyZXRfa2V5` |

### Optional Environment Variables

| Variable | Purpose | Default | Notes |
|----------|---------|---------|--------|
| `AIRTEL_MONEY_TIMEOUT` | API request timeout (ms) | 30000 | Niger 2G optimization |
| `AIRTEL_MONEY_RETRY_ATTEMPTS` | Failed request retry count | 3 | Network resilience |
| `AIRTEL_MONEY_RATE_LIMIT` | Requests per minute | 60 | API rate limiting |
| `AIRTEL_MONEY_SSL_VERIFY` | SSL certificate verification | true | Security requirement |

## Credential Storage Strategy

### AWS Secrets Manager Configuration

```typescript
// Production secrets structure
const productionSecrets = {
  "airtel-money/production": {
    client_id: "prod-client-id",
    client_secret: "prod-client-secret", 
    merchant_id: "prod-merchant-id",
    merchant_pin_encrypted: "encrypted-pin",
    webhook_secret: "webhook-secret",
    last_rotated: "2025-08-23T00:00:00Z",
    next_rotation: "2025-11-23T00:00:00Z"
  }
}

// Development secrets structure  
const developmentSecrets = {
  "airtel-money/development": {
    client_id: "sandbox-client-id",
    client_secret: "sandbox-client-secret",
    webhook_secret: "sandbox-webhook-secret"
  }
}
```

### Local Development Configuration

```bash
# .env.local (never commit to repository)
AIRTEL_MONEY_CLIENT_ID=sandbox-sahacare-dev
AIRTEL_MONEY_CLIENT_SECRET=development_secret_key_256_bits
AIRTEL_MONEY_API_URL=https://openapi-sandbox.airtel.africa/merchant/v1
AIRTEL_MONEY_WEBHOOK_SECRET=dev_webhook_secret_for_local_testing
USE_MOCK_AIRTEL_MONEY=true
```

## Credential Rotation Procedures

### Automatic Rotation Schedule

- **Production**: Every 90 days (quarterly)
- **Staging**: Every 30 days (monthly)  
- **Development**: Manual rotation as needed

### Rotation Workflow

#### Phase 1: Pre-Rotation Preparation

1. **Schedule Maintenance Window**
   ```bash
   # Notify operations team 7 days before rotation
   ./scripts/notify-credential-rotation.sh airtel-money 2025-11-23
   ```

2. **Generate New Credentials**
   ```bash
   # Request new credentials from Airtel Money portal
   curl -X POST https://partners.airtel.africa/api/credentials/rotate \
     -H "Authorization: Bearer ${PARTNER_TOKEN}" \
     -d '{"merchant_id": "'${AIRTEL_MERCHANT_ID}'"}'
   ```

3. **Validate New Credentials**
   ```bash
   # Test authentication with new credentials
   npm run test:credentials -- --environment=staging --provider=airtel-money
   ```

#### Phase 2: Credential Deployment

1. **Update AWS Secrets Manager**
   ```bash
   aws secretsmanager update-secret \
     --secret-id "airtel-money/production" \
     --secret-string file://new-airtel-credentials.json
   ```

2. **Deploy to Staging Environment**
   ```bash
   kubectl apply -f k8s/staging/airtel-money-secret.yaml
   kubectl rollout restart deployment/payment-domain -n staging
   ```

3. **Validation Testing**
   ```bash
   # Run comprehensive payment flow tests
   npm run test:integration -- --provider=airtel-money --environment=staging
   ```

#### Phase 3: Production Deployment

1. **Blue-Green Deployment**
   ```bash
   # Deploy with new credentials to green environment
   ./scripts/deploy-green.sh --service=payment-domain --credentials=airtel-money
   
   # Switch traffic after validation
   ./scripts/switch-traffic.sh --service=payment-domain --environment=green
   ```

2. **Monitoring and Validation**
   ```bash
   # Monitor payment success rates for 2 hours
   ./scripts/monitor-payment-health.sh --duration=2h --provider=airtel-money
   ```

#### Phase 4: Cleanup

1. **Revoke Old Credentials**
   ```bash
   # Revoke old credentials after 24-hour grace period
   curl -X DELETE https://partners.airtel.africa/api/credentials/revoke \
     -H "Authorization: Bearer ${PARTNER_TOKEN}" \
     -d '{"credential_id": "'${OLD_CREDENTIAL_ID}'"}'
   ```

2. **Update Documentation**
   ```bash
   # Update credential rotation log
   echo "$(date): Airtel Money credentials rotated successfully" >> docs/credential-rotation-log.txt
   ```

## Emergency Credential Recovery

### Credential Compromise Response

1. **Immediate Actions (< 5 minutes)**
   ```bash
   # Disable compromised credentials immediately
   aws secretsmanager update-secret \
     --secret-id "airtel-money/production" \
     --secret-string '{"status": "disabled"}'
   
   # Switch to backup credentials
   kubectl patch deployment payment-domain -p '{"spec":{"template":{"spec":{"containers":[{"name":"payment-service","env":[{"name":"USE_BACKUP_CREDENTIALS","value":"true"}]}]}}}}'
   ```

2. **Generate Emergency Credentials (< 30 minutes)**
   ```bash
   # Contact Airtel Money emergency support
   curl -X POST https://partners.airtel.africa/api/emergency/credentials \
     -H "X-Emergency-Token: ${EMERGENCY_TOKEN}" \
     -d '{"reason": "credential_compromise", "merchant_id": "'${MERCHANT_ID}'"}'
   ```

3. **Deploy Emergency Fix (< 1 hour)**
   ```bash
   # Deploy with emergency credentials
   ./scripts/emergency-deploy.sh --provider=airtel-money --incident-id=${INCIDENT_ID}
   ```

### Validation Scripts

#### Credential Validation

```bash
#!/bin/bash
# scripts/validate-airtel-credentials.sh

set -e

echo "Validating Airtel Money credentials..."

# Test authentication
AUTH_RESPONSE=$(curl -s -X POST "${AIRTEL_MONEY_API_URL}/auth/oauth2/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=${AIRTEL_MONEY_CLIENT_ID}&client_secret=${AIRTEL_MONEY_CLIENT_SECRET}&grant_type=client_credentials")

if [[ $(echo $AUTH_RESPONSE | jq -r '.access_token') != "null" ]]; then
  echo "✅ Authentication successful"
else
  echo "❌ Authentication failed"
  exit 1
fi

# Test API connectivity
ACCESS_TOKEN=$(echo $AUTH_RESPONSE | jq -r '.access_token')
API_TEST=$(curl -s -X GET "${AIRTEL_MONEY_API_URL}/merchant/balance" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

if [[ $(echo $API_TEST | jq -r '.status') == "success" ]]; then
  echo "✅ API connectivity confirmed"
else
  echo "❌ API connectivity failed"
  exit 1
fi

echo "✅ All Airtel Money credentials validated successfully"
```

#### Webhook Signature Testing

```bash
#!/bin/bash
# scripts/test-airtel-webhook.sh

WEBHOOK_URL="http://localhost:3001/webhooks/airtel-money"
TEST_PAYLOAD='{"transaction_id":"test-123","status":"TS","amount":5000}'
SIGNATURE=$(echo -n "$TEST_PAYLOAD" | openssl dgst -sha256 -hmac "$AIRTEL_MONEY_WEBHOOK_SECRET" -binary | base64)

curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-Airtel-Signature: $SIGNATURE" \
  -d "$TEST_PAYLOAD"

if [[ $? -eq 0 ]]; then
  echo "✅ Webhook signature verification successful"
else
  echo "❌ Webhook signature verification failed"
  exit 1
fi
```

## Monitoring and Alerting

### Credential Expiration Monitoring

```yaml
# CloudWatch Alarm Configuration
AirtelMoneyCredentialExpiration:
  Type: AWS::CloudWatch::Alarm
  Properties:
    AlarmName: "AirtelMoney-Credential-Expiring"
    AlarmDescription: "Airtel Money credentials expire within 7 days"
    MetricName: "CredentialDaysUntilExpiration"
    Namespace: "SahaCare/Credentials"
    Statistic: Minimum
    Period: 3600
    EvaluationPeriods: 1
    Threshold: 7
    ComparisonOperator: LessThanThreshold
    AlarmActions:
      - !Ref CredentialRotationTopic
```

### Failed Authentication Alerting

```yaml
# Failed authentication detection
AirtelMoneyAuthFailures:
  Type: AWS::CloudWatch::Alarm
  Properties:
    AlarmName: "AirtelMoney-Authentication-Failures"
    AlarmDescription: "Multiple Airtel Money authentication failures detected"
    MetricName: "AuthenticationFailures"
    Namespace: "SahaCare/Payment"
    Statistic: Sum
    Period: 300
    EvaluationPeriods: 2
    Threshold: 5
    ComparisonOperator: GreaterThanThreshold
```

## Compliance and Audit Requirements

### Audit Trail Logging

All credential operations must be logged with:
- **Timestamp**: ISO 8601 format with timezone
- **User Identity**: System or user performing operation  
- **Action**: Credential creation, rotation, access, revocation
- **Result**: Success/failure with error details
- **IP Address**: Source IP of request
- **Request ID**: Unique identifier for correlation

### Niger Healthcare Compliance

- **Data Retention**: Credential audit logs retained for 7 years
- **Access Control**: Role-based access with MFA requirement
- **Encryption**: All credentials encrypted at rest with AES-256
- **Network Security**: TLS 1.3 for all API communications
- **Regular Audits**: Quarterly credential access reviews

## Contact Information

### Primary Contacts
- **Technical Lead**: DevOps Team (devops@sahacare.ne)
- **Security Lead**: Security Team (security@sahacare.ne)  
- **Airtel Money Support**: Niger Partner Support (+227 XX XX XX XX)

### Emergency Contacts (24/7)
- **On-Call Engineer**: +227 XX XX XX XX
- **Security Incident Response**: security-incident@sahacare.ne
- **Airtel Money Emergency**: emergency-support@airtel.africa

---

**Document Version**: 1.0  
**Last Updated**: 2025-08-23  
**Next Review**: 2025-11-23  
**Owner**: Payment Domain Team