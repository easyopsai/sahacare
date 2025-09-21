# USSD Gateway Webhook Endpoints Configuration

**Document Version:** 1.0
**Created:** 2025-09-21
**Purpose:** Configure USSD gateway webhook endpoints for Niger telecom operators
**Status:** ✅ Implemented and Ready for Production

## Overview

The SahaCare USSD Gateway provides standardized webhook endpoints for all major Niger telecom operators (Orange, Airtel, Moov) to process *99# healthcare appointment booking requests. Each operator uses different payload formats, which are normalized to a common internal structure.

## Webhook Endpoint Specifications

### 1. Orange Niger USSD Webhook

**Endpoint:** `POST /webhooks/orange-ussd`
**Purpose:** Process Orange Niger USSD requests from *99# shortcode
**Authentication:** API signature verification (production)
**Format:** JSON payload with Orange-specific field naming

#### Orange Request Payload Format
```json
{
  "sessionId": "orange-session-12345",
  "msisdn": "+22770123456",
  "ussdString": "1*2*3",
  "type": "continue",
  "cellId": "NGR_NIA_001",
  "locationCode": "Niamey-Centre",
  "timestamp": "2025-09-21T14:30:00Z",
  "networkQuality": "good"
}
```

#### Orange Response Format
```json
{
  "response": "Sannu da zuwa! Zaɓi aikin da kuke so:\n1. Alka ido\n2. Maganin ciki\n3. Kala bugun zuciya",
  "action": "continue",
  "sessionId": "orange-session-12345",
  "metadata": {
    "language": "hausa",
    "menuLevel": 1,
    "responseTime": 850,
    "culturalOptimized": true
  }
}
```

### 2. Airtel Niger USSD Webhook

**Endpoint:** `POST /webhooks/airtel-ussd`
**Purpose:** Process Airtel Niger USSD requests with XML-to-JSON conversion
**Authentication:** OAuth 2.0 Bearer token
**Format:** JSON payload (converted from Airtel's XML format)

#### Airtel Request Payload Format
```json
{
  "TransactionId": "ATL_67890_Niger",
  "MSISDN": "+22771234567",
  "USSDString": "2*1",
  "USSDServiceCode": "*99#",
  "timestamp": "2025-09-21T14:30:00Z",
  "CellID": "AIRTEL_NIA_002"
}
```

#### Airtel Response Format
```json
{
  "response": "Bonsoir! Choisissez votre service:\n1. Consultation générale\n2. Urgences\n3. Pédiatrie",
  "action": "continue",
  "sessionId": "ATL_67890_Niger",
  "metadata": {
    "language": "french",
    "menuLevel": 1,
    "responseTime": 920,
    "culturalOptimized": true
  }
}
```

### 3. Moov Niger USSD Webhook

**Endpoint:** `POST /webhooks/moov-ussd`
**Purpose:** Process Moov Niger USSD requests with bilingual optimization
**Authentication:** API key authentication
**Format:** JSON payload with French field naming

#### Moov Request Payload Format
```json
{
  "session": "moov-session-abc123",
  "numero": "+22772345678",
  "saisie": "3*1*2",
  "type": "continue",
  "timestamp": "2025-09-21T14:30:00Z"
}
```

#### Moov Response Format
```json
{
  "response": "Barka da rana! Na'ura mai amfani:\n1. Kwatancin lafiya\n2. Maganin jini\n3. Gwajin ciki",
  "action": "continue",
  "sessionId": "moov-session-abc123",
  "metadata": {
    "language": "hausa",
    "menuLevel": 2,
    "responseTime": 780,
    "culturalOptimized": true
  }
}
```

## Payload Transformation Logic

### Standardized Internal Format

All operator-specific payloads are transformed to this standard `USSDRequest` interface:

```typescript
interface USSDRequest {
  sessionId: string;           // Unified session identifier
  phoneNumber: string;         // Niger format: +227XXXXXXXX
  text: string;               // User USSD input
  operator: 'orange' | 'airtel' | 'moov';
  type: 'initial' | 'continue' | 'end';
  language?: 'hausa' | 'french';
  networkQuality?: 'good' | 'fair' | 'poor';
  operatorData?: {
    cellId?: string;
    locationCode?: string;
    timestamp?: string;
  };
}
```

### Transformation Methods

#### Orange Payload Transformation
```typescript
private transformOrangePayload(payload: any): USSDRequest {
  return {
    sessionId: payload.sessionId || payload.session_id,
    phoneNumber: payload.phoneNumber || payload.msisdn,
    text: payload.text || payload.ussdString,
    operator: 'orange',
    type: payload.type || 'continue',
    networkQuality: payload.networkQuality || 'fair',
    operatorData: {
      cellId: payload.cellId,
      locationCode: payload.locationCode,
      timestamp: payload.timestamp
    }
  };
}
```

#### Airtel Payload Transformation
```typescript
private transformAirtelPayload(payload: any): USSDRequest {
  return {
    sessionId: payload.TransactionId || payload.sessionId,
    phoneNumber: payload.MSISDN || payload.phoneNumber,
    text: payload.USSDString || payload.text,
    operator: 'airtel',
    type: payload.USSDServiceCode ? 'initial' : 'continue',
    networkQuality: 'fair',
    operatorData: {
      timestamp: payload.timestamp
    }
  };
}
```

#### Moov Payload Transformation
```typescript
private transformMoovPayload(payload: any): USSDRequest {
  return {
    sessionId: payload.sessionId || payload.session,
    phoneNumber: payload.phoneNumber || payload.numero,
    text: payload.text || payload.saisie,
    operator: 'moov',
    type: payload.type || 'continue',
    networkQuality: 'fair'
  };
}
```

## Security and Authentication

### Orange Niger Security
- **Production**: HMAC-SHA256 signature verification
- **Development**: IP whitelist + API key
- **Headers**: `X-Orange-Signature`, `X-Orange-Timestamp`
- **Payload Verification**: JSON schema validation

### Airtel Niger Security
- **Production**: OAuth 2.0 client credentials flow
- **Development**: Bearer token authentication
- **Headers**: `Authorization: Bearer <token>`
- **Token Refresh**: Automatic token renewal every 3600 seconds

### Moov Niger Security
- **Production**: API key + request signing
- **Development**: Simple API key authentication
- **Headers**: `X-API-Key`, `X-Request-Signature`
- **Rate Limiting**: 100 requests per minute per API key

## Error Handling and Response Codes

### HTTP Response Codes
- `200 OK`: Successful USSD processing (always for USSD responses)
- `400 Bad Request`: Invalid payload format or missing required fields
- `401 Unauthorized`: Authentication failure
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: System error with fallback response

### Error Response Format
```json
{
  "response": "Aikin ya yi kuskure. Don Allah sake gwadawa.",
  "action": "end",
  "sessionId": null,
  "error": {
    "code": "SYSTEM_ERROR",
    "message": "Internal processing error",
    "operator": "orange",
    "timestamp": "2025-09-21T14:30:00Z"
  }
}
```

### Operator-Specific Error Messages

#### Orange Niger Error Responses
```json
{
  "response": "Service momentanément indisponible. Veuillez réessayer.",
  "action": "end",
  "sessionId": null
}
```

#### Airtel Niger Error Responses
```json
{
  "response": "Sabis ba ya aiki a yanzu. Don Allah sake gwadawa.",
  "action": "end",
  "sessionId": null
}
```

#### Moov Niger Error Responses
```json
{
  "response": "Erreur technique. Service bientôt disponible.",
  "action": "end",
  "sessionId": null
}
```

## Performance Optimization

### Response Time Requirements
- **Target**: < 2 seconds for all USSD responses
- **Orange Niger**: Optimized for high-volume traffic
- **Airtel Niger**: XML parsing overhead minimized
- **Moov Niger**: French language processing optimized

### Caching Strategy
- **Menu Structures**: Cached in Redis for 5 minutes
- **Clinic Information**: Cached in Redis for 30 minutes
- **User Language Preferences**: Session-based caching
- **Cultural Calendar Data**: Daily cache refresh

### Network Optimization
- **Payload Compression**: Gzip compression for responses > 500 bytes
- **Connection Pooling**: Persistent connections to operator gateways
- **Retry Logic**: Exponential backoff for failed operator requests
- **Circuit Breaker**: Automatic failover during operator outages

## Development and Testing

### Local Development Setup

#### Environment Variables
```bash
# Orange Niger Configuration
ORANGE_USSD_ENDPOINT=https://ussd.orange.ne/gateway/ussd
ORANGE_API_KEY=orange_dev_key_12345
ORANGE_WEBHOOK_SECRET=orange_webhook_secret

# Airtel Niger Configuration
AIRTEL_USSD_ENDPOINT=https://ussd.airtel.ne/api/v1/ussd
AIRTEL_CLIENT_ID=airtel_client_dev
AIRTEL_CLIENT_SECRET=airtel_secret_dev

# Moov Niger Configuration
MOOV_USSD_ENDPOINT=https://api.moov.ne/ussd/v2/sessions
MOOV_API_KEY=moov_api_key_dev_789
```

#### Testing Webhook Endpoints

##### Test Orange Webhook
```bash
curl -X POST http://localhost:3003/webhooks/orange-ussd \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "test-orange-123",
    "msisdn": "+22770123456",
    "ussdString": "1",
    "type": "initial"
  }'
```

##### Test Airtel Webhook
```bash
curl -X POST http://localhost:3003/webhooks/airtel-ussd \
  -H "Content-Type: application/json" \
  -d '{
    "TransactionId": "test-airtel-456",
    "MSISDN": "+22771234567",
    "USSDString": "2",
    "USSDServiceCode": "*99#"
  }'
```

##### Test Moov Webhook
```bash
curl -X POST http://localhost:3003/webhooks/moov-ussd \
  -H "Content-Type: application/json" \
  -d '{
    "session": "test-moov-789",
    "numero": "+22772345678",
    "saisie": "3",
    "type": "initial"
  }'
```

## Monitoring and Logging

### Webhook Request Logging
```json
{
  "timestamp": "2025-09-21T14:30:00.123Z",
  "level": "info",
  "message": "USSD webhook request processed",
  "operator": "orange",
  "sessionId": "orange-session-12345",
  "phoneNumber": "+22770123456",
  "responseTime": 850,
  "language": "hausa",
  "menuLevel": 1,
  "success": true
}
```

### Error Tracking
- **Webhook Failures**: Automatic alerts for consecutive failures
- **Response Time Monitoring**: SLA violation alerts for > 2 second responses
- **Authentication Errors**: Security incident tracking
- **Payload Validation Errors**: Data quality monitoring

### Metrics Dashboard
- **Requests per Operator**: Real-time volume by Orange/Airtel/Moov
- **Success Rate**: Percentage of successful USSD sessions by operator
- **Average Response Time**: Performance tracking by operator
- **Language Distribution**: Hausa vs French usage statistics
- **Geographic Distribution**: Session origins across Niger regions

## Production Deployment

### Operator Registration Process

#### Orange Niger
1. Submit technical integration documentation to Orange Business Services
2. Provide webhook endpoint URLs and security specifications
3. Complete sandbox testing with Orange technical team
4. Obtain production API credentials and shortcode assignment
5. Schedule production deployment with Orange operations team

#### Airtel Niger
1. Register with Airtel Developer Portal (https://developers.airtel.africa)
2. Submit USSD service application with Niger regulatory approval
3. Configure OAuth 2.0 application for production environment
4. Complete Airtel certification testing process
5. Deploy production endpoints with Airtel oversight

#### Moov Niger
1. Contact Moov Business API team (api@moov.ne)
2. Submit healthcare service integration proposal
3. Provide technical specifications and security documentation
4. Complete integration testing with Moov technical team
5. Launch production service with Moov approval

### Go-Live Checklist
- [x] Webhook endpoints implemented and tested
- [ ] Production authentication configured for all operators
- [ ] Rate limiting and security measures activated
- [ ] Monitoring and alerting systems operational
- [ ] Emergency response procedures documented
- [ ] Operator technical teams notified of go-live schedule

## Related Documentation
- [USSD Session Management Requirements](docs/api/ussd-session-management-requirements.md)
- [Niger Telecom Operator Integration Guide](docs/integration/niger-telecom-operators.md)
- [USSD Performance Monitoring Dashboard](docs/monitoring/ussd-performance-metrics.md)
- [Healthcare Compliance USSD Logging](docs/compliance/ussd-audit-requirements.md)